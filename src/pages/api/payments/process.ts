import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { verifyAuthRequest } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

type ProcessPaymentBody = {
  bookingId: string;
  method: "CARD" | "TRANSFER" | "EWALLET" | "OTHER";
  reference?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return sendError(res, "Method Not Allowed", 405);
  }

  return handleProcessPayment(req, res);
}

async function handleProcessPayment(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify auth
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    const { bookingId, method, reference }: ProcessPaymentBody = req.body;

    // Validation
    if (!bookingId || !method) {
      return sendError(res, "Missing required fields", 400);
    }

    // Get booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        customer: true,
        vehicle: true,
      },
    });

    if (!booking) {
      return sendError(res, "Booking not found", 404);
    }

    // Check if user is the customer
    if (booking.customerId !== payload.id) {
      return sendError(res, "You can only pay for your own bookings", 403);
    }

    // Check if already paid
    if (booking.paymentStatus === "SUCCESS") {
      return sendError(res, "Booking already paid", 409);
    }

    // Check if booking is cancelled
    if (booking.status === "CANCELLED") {
      return sendError(res, "Cannot pay for cancelled booking", 409);
    }

    // Create or update payment
    let payment = await prisma.payment.findUnique({
      where: { bookingId },
    });

    if (payment) {
      // Update existing payment
      payment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          method,
          reference: reference || null,
          status: "PENDING",
          updatedAt: new Date(),
        },
      });
    } else {
      // Create new payment
      payment = await prisma.payment.create({
        data: {
          bookingId,
          amount: booking.totalPrice,
          method,
          provider: "manual", // For local testing
          reference: reference || null,
          status: "PENDING",
        },
      });
    }

    // For local testing: auto-approve payments
    // In production, this would integrate with Midtrans/Xendit
    const isTestMode = process.env.NODE_ENV === "development";

    if (isTestMode) {
      // Auto-approve payment in development
      payment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "SUCCESS",
          transactionId: `TEST-${Date.now()}`,
          paidAt: new Date(),
        },
      });

      // Update booking status
      await prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: "CONFIRMED",
          paymentStatus: "SUCCESS",
        },
      });
    }

    return sendSuccess(
      res,
      {
        payment,
        booking: {
          id: booking.id,
          status: booking.status,
          totalPrice: booking.totalPrice,
        },
        message: isTestMode
          ? "Payment processed (test mode - auto approved)"
          : "Payment initiated - waiting for verification",
      },
      "Payment processed successfully",
      201,
    );
  } catch (error) {
    console.error("Process payment error:", error);
    return sendError(res, "Failed to process payment", 500);
  }
}
