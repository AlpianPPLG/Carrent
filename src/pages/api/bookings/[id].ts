import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { verifyAuthRequest } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return sendError(res, "Invalid booking ID", 400);
  }

  if (req.method === "GET") {
    return handleGetBooking(id, res);
  } else if (req.method === "PUT") {
    return handleUpdateBooking(id, req, res);
  } else if (req.method === "POST") {
    return handleCancelBooking(id, req, res);
  } else {
    return sendError(res, "Method Not Allowed", 405);
  }
}

async function handleGetBooking(bookingId: string, res: NextApiResponse) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        customer: true,
        vehicle: {
          include: {
            owner: {
              select: {
                id: true,
                fullName: true,
                phone: true,
                email: true,
              },
            },
          },
        },
        driver: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
        payment: true,
        review: true,
      },
    });

    if (!booking) {
      return sendError(res, "Booking not found", 404);
    }

    return sendSuccess(res, booking, "Booking retrieved successfully", 200);
  } catch (error) {
    console.error("Get booking error:", error);
    return sendError(res, "Failed to retrieve booking", 500);
  }
}

async function handleUpdateBooking(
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

    // Get booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        vehicle: {
          include: {
            owner: true,
          },
        },
      },
    });

    if (!booking) {
      return sendError(res, "Booking not found", 404);
    }

    const { status, paymentStatus, driverId, notes } = req.body;

    // Check authorization
    const isCustomer = booking.customerId === payload.id;
    const isOwner = booking.vehicle.owner.id === payload.id;
    const isAdmin = payload.role === "ADMIN";

    if (!isCustomer && !isOwner && !isAdmin) {
      return sendError(res, "Unauthorized to update this booking", 403);
    }

    // Validate status transitions
    if (status) {
      const validTransitions: Record<string, string[]> = {
        PENDING_PAYMENT: ["CONFIRMED", "CANCELLED"],
        CONFIRMED: ["COMPLETED", "CANCELLED"],
        COMPLETED: [],
        CANCELLED: [],
      };

      if (!validTransitions[booking.status].includes(status)) {
        return sendError(
          res,
          `Cannot transition from ${booking.status} to ${status}`,
          409,
        );
      }
    }

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        ...(status && { status }),
        ...(paymentStatus && { paymentStatus }),
        ...(driverId && { driverId }),
        ...(notes && { notes }),
      },
      include: {
        customer: {
          select: {
            fullName: true,
            email: true,
          },
        },
        vehicle: {
          select: {
            name: true,
            plate: true,
          },
        },
        payment: true,
      },
    });

    return sendSuccess(
      res,
      updatedBooking,
      "Booking updated successfully",
      200,
    );
  } catch (error) {
    console.error("Update booking error:", error);
    return sendError(res, "Failed to update booking", 500);
  }
}

async function handleCancelBooking(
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

    const { reason } = req.body;

    // Get booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return sendError(res, "Booking not found", 404);
    }

    // Check authorization (only customer or admin can cancel)
    if (booking.customerId !== payload.id && payload.role !== "ADMIN") {
      return sendError(res, "Only customer or admin can cancel bookings", 403);
    }

    // Check if can be cancelled
    if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
      return sendError(
        res,
        "Booking cannot be cancelled in current status",
        409,
      );
    }

    // Check if start date has passed
    if (booking.startDate < new Date()) {
      return sendError(
        res,
        "Cannot cancel booking that has already started",
        409,
      );
    }

    // Cancel booking
    const cancelledBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancellationReason: reason,
      },
      include: {
        customer: {
          select: {
            fullName: true,
            email: true,
          },
        },
        vehicle: {
          select: {
            name: true,
          },
        },
      },
    });

    return sendSuccess(
      res,
      cancelledBooking,
      "Booking cancelled successfully",
      200,
    );
  } catch (error) {
    console.error("Cancel booking error:", error);
    return sendError(res, "Failed to cancel booking", 500);
  }
}
