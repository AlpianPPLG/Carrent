import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { verifyAuthRequest } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "GET") {
    return handleGetBookings(req, res);
  } else if (req.method === "POST") {
    return handleCreateBooking(req, res);
  } else {
    return sendError(res, "Method Not Allowed", 405);
  }
}

async function handleGetBookings(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify auth
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    const { page = "1", limit = "10", status } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Build filter based on role
    let where: any = {};

    if (payload.role === "CUSTOMER") {
      where.customerId = payload.id;
    } else if (payload.role === "OWNER") {
      where.vehicle = {
        ownerId: payload.id,
      };
    }
    // ADMIN can see all bookings

    if (status) {
      where.status = status as string;
    }

    // Get bookings
    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
          vehicle: {
            select: {
              id: true,
              name: true,
              type: true,
              plate: true,
              images: true,
              owner: {
                select: {
                  id: true,
                  fullName: true,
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
          payment: {
            select: {
              id: true,
              status: true,
              method: true,
            },
          },
        },
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
      }),
      prisma.booking.count({ where }),
    ]);

    return sendSuccess(
      res,
      {
        bookings,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
      "Bookings retrieved successfully",
      200,
    );
  } catch (error) {
    console.error("Get bookings error:", error);
    return sendError(res, "Failed to retrieve bookings", 500);
  }
}

async function handleCreateBooking(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify auth
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    // Only CUSTOMER can create bookings
    if (payload.role !== "CUSTOMER") {
      return sendError(res, "Only customers can create bookings", 403);
    }

    const {
      vehicleId,
      startDate,
      endDate,
      pickupLocation,
      dropoffLocation,
      driverId,
      insuranceAmount = 0,
      addOnsCost = 0,
      notes,
    } = req.body;

    // Validation
    if (!vehicleId || !startDate || !endDate) {
      return sendError(res, "Missing required fields", 400);
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return sendError(res, "End date must be after start date", 400);
    }

    if (start < new Date()) {
      return sendError(res, "Cannot book in the past", 400);
    }

    // Get vehicle
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      return sendError(res, "Vehicle not found", 404);
    }

    if (vehicle.status !== "ACTIVE") {
      return sendError(res, "Vehicle is not available for booking", 409);
    }

    // Check availability - no overlapping bookings
    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        vehicleId,
        status: { not: "CANCELLED" },
        OR: [
          {
            AND: [{ startDate: { lte: start } }, { endDate: { gte: start } }],
          },
          {
            AND: [{ startDate: { lte: end } }, { endDate: { gte: end } }],
          },
        ],
      },
    });

    if (conflictingBooking) {
      return sendError(res, "Vehicle is already booked for these dates", 409);
    }

    // Calculate total price
    const days = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
    );

    let pricePerDay = vehicle.pricePerDay.toNumber();

    // Use weekly price if >= 7 days and available
    if (days >= 7 && vehicle.pricePerWeek) {
      const weeks = Math.floor(days / 7);
      const remainingDays = days % 7;
      pricePerDay = (
        (weeks * vehicle.pricePerWeek.toNumber() +
          remainingDays * vehicle.pricePerDay.toNumber()) /
        days
      ).toFixed(2) as any;
    }

    // Use monthly price if >= 30 days and available
    if (days >= 30 && vehicle.pricePerMonth) {
      const months = Math.floor(days / 30);
      const remainingDays = days % 30;
      pricePerDay = (
        (months * vehicle.pricePerMonth.toNumber() +
          remainingDays * vehicle.pricePerDay.toNumber()) /
        days
      ).toFixed(2) as any;
    }

    const totalPrice = days * pricePerDay + insuranceAmount + addOnsCost;

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        customerId: payload.id,
        vehicleId,
        startDate: start,
        endDate: end,
        pickupLocation: pickupLocation || "Default Location",
        dropoffLocation: dropoffLocation || "Default Location",
        driverId: driverId || null,
        totalPrice,
        insuranceAmount,
        addOnsCost,
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
        notes,
      },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            name: true,
            plate: true,
          },
        },
        payment: true,
      },
    });

    return sendSuccess(res, booking, "Booking created successfully", 201);
  } catch (error) {
    console.error("Create booking error:", error);
    return sendError(res, "Failed to create booking", 500);
  }
}
