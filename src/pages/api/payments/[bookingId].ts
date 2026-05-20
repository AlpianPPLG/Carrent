import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { verifyAuthRequest } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { bookingId } = req.query;

  if (!bookingId || typeof bookingId !== "string") {
    return sendError(res, "Invalid booking ID", 400);
  }

  if (req.method === "GET") {
    return handleGetPaymentStatus(bookingId, req, res);
  } else if (req.method === "POST") {
    return handleVerifyPayment(bookingId, req, res);
  } else {
    return sendError(res, "Method Not Allowed", 405);
  }
}

async function handleGetPaymentStatus(
  bookingId: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    // Verify auth
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    // Get payment
    const payment = await prisma.payment.findUnique({
      where: { bookingId },
      include: {
        booking: {
          select: {
            id: true,
            status: true,
            totalPrice: true,
            customer: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      return sendError(res, "Payment not found", 404);
    }

    // Check authorization
    if (
      payment.booking.customer.id !== payload.id &&
      payload.role !== "ADMIN"
    ) {
      return sendError(res, "Unauthorized", 403);
    }

    return sendSuccess(
      res,
      payment,
      "Payment status retrieved successfully",
      200,
    );
  } catch (error) {
    console.error("Get payment status error:", error);
    return sendError(res, "Failed to retrieve payment status", 500);
  }
}

async function handleVerifyPayment(
  bookingId: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    // This endpoint is for webhook verification from payment gateway
    // In production, verify the signature first

    const { status, transactionId } = req.body;

    if (!status) {
      return sendError(res, "Missing status", 400);
    }

    // Get payment
    const payment = await prisma.payment.findUnique({
      where: { bookingId },
      include: {
        booking: true,
      },
    });

    if (!payment) {
      return sendError(res, "Payment not found", 404);
    }

    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status,
        transactionId: transactionId || payment.transactionId,
        paidAt: status === "SUCCESS" ? new Date() : null,
      },
    });

    // Update booking status based on payment status
    let bookingStatus = payment.booking.status;
    let paymentStatus = status;

    if (status === "SUCCESS") {
      bookingStatus = "CONFIRMED";
      paymentStatus = "SUCCESS";
    } else if (status === "FAILED") {
      bookingStatus = "PENDING_PAYMENT";
      paymentStatus = "FAILED";
    }

    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: bookingStatus,
        paymentStatus: paymentStatus,
      },
    });

    return sendSuccess(
      res,
      updatedPayment,
      "Payment verified successfully",
      200,
    );
  } catch (error) {
    console.error("Verify payment error:", error);
    return sendError(res, "Failed to verify payment", 500);
  }
}
