import { prisma } from "@/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";
import { BookingStatus, PaymentStatus } from "@prisma/client";

interface CreateBookingData {
  vehicleId: string;
  startDate: Date;
  endDate: Date;
  pickupLocation?: string;
  dropoffLocation?: string;
  driverId?: string;
  insuranceAmount?: number;
  addOnsCost?: number;
  notes?: string;
}

export const bookingService = {
  // Calculate booking price
  async calculatePrice(
    vehicleId: string,
    startDate: Date,
    endDate: Date,
    insuranceAmount: number = 0,
    addOnsCost: number = 0,
  ) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      throw new Error("Vehicle not found");
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    const days = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (days <= 0) {
      throw new Error("End date must be after start date");
    }

    // Determine pricing tier
    let pricePerDay = Number(vehicle.pricePerDay);

    if (days >= 7 && vehicle.pricePerWeek) {
      const weeks = Math.floor(days / 7);
      const remainingDays = days % 7;
      pricePerDay =
        (weeks * Number(vehicle.pricePerWeek) +
          remainingDays * Number(vehicle.pricePerDay)) /
        days;
    } else if (days >= 30 && vehicle.pricePerMonth) {
      const months = Math.floor(days / 30);
      const remainingDays = days % 30;
      pricePerDay =
        (months * Number(vehicle.pricePerMonth) +
          remainingDays * Number(vehicle.pricePerDay)) /
        days;
    }

    const basePrice = days * pricePerDay;
    const totalPrice = basePrice + insuranceAmount + addOnsCost;

    return {
      days,
      pricePerDay: Number(pricePerDay.toFixed(2)),
      basePrice: Number(basePrice.toFixed(2)),
      insuranceAmount,
      addOnsCost,
      totalPrice: Number(totalPrice.toFixed(2)),
    };
  },

  // Create booking
  async createBooking(customerId: string, data: CreateBookingData) {
    const { vehicleId, startDate, endDate } = data;

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      throw new Error("End date must be after start date");
    }

    if (start < new Date()) {
      throw new Error("Start date must be in the future");
    }

    // Check vehicle exists and is active
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      throw new Error("Vehicle not found");
    }

    if (vehicle.status !== "ACTIVE") {
      throw new Error("Vehicle is not available");
    }

    // Check availability
    const conflict = await prisma.booking.findFirst({
      where: {
        vehicleId,
        status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
        OR: [
          {
            startDate: { lt: end },
            endDate: { gt: start },
          },
        ],
      },
    });

    if (conflict) {
      throw new Error("Vehicle is not available for the selected dates");
    }

    // Calculate price
    const pricing = await this.calculatePrice(
      vehicleId,
      start,
      end,
      data.insuranceAmount || 0,
      data.addOnsCost || 0,
    );

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        customerId,
        vehicleId,
        startDate: start,
        endDate: end,
        pickupLocation: data.pickupLocation || "Default Location",
        dropoffLocation: data.dropoffLocation || "Default Location",
        driverId: data.driverId,
        insuranceAmount: data.insuranceAmount || 0,
        addOnsCost: data.addOnsCost || 0,
        totalPrice: new Decimal(pricing.totalPrice),
        notes: data.notes,
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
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
      },
    });

    return {
      booking,
      pricing,
    };
  },

  // Get booking by ID
  async getBookingById(id: string) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            name: true,
            plate: true,
            pricePerDay: true,
          },
        },
        driver: true,
        payment: true,
        review: true,
      },
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    return booking;
  },

  // List bookings with role-based filtering
  async listBookings(
    userId: string,
    userRole: string,
    page: number = 1,
    limit: number = 10,
    filters?: {
      status?: string;
      dateFrom?: Date;
      dateTo?: Date;
    },
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    // Role-based filtering
    if (userRole === "CUSTOMER") {
      where.customerId = userId;
    } else if (userRole === "OWNER") {
      where.vehicle = {
        ownerId: userId,
      };
    }
    // ADMIN sees all bookings

    if (filters?.status) where.status = filters.status;

    if (filters?.dateFrom || filters?.dateTo) {
      where.startDate = {
        ...(filters.dateFrom && { gte: filters.dateFrom }),
        ...(filters.dateTo && { lte: filters.dateTo }),
      };
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limit,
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
        orderBy: { createdAt: "desc" },
      }),
      prisma.booking.count({ where }),
    ]);

    return {
      bookings,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  // Update booking status
  async updateBookingStatus(
    id: string,
    status: BookingStatus,
    userId: string,
    userRole: string,
  ) {
    const booking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    // Check authorization
    if (
      booking.customerId !== userId &&
      userRole !== "ADMIN" &&
      userRole !== "OWNER"
    ) {
      throw new Error("Unauthorized");
    }

    // Validate status transition
    const validTransitions: Record<string, string[]> = {
      PENDING_PAYMENT: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["COMPLETED", "CANCELLED"],
      COMPLETED: [],
      CANCELLED: [],
    };

    if (!validTransitions[booking.status].includes(status)) {
      throw new Error(`Cannot transition from ${booking.status} to ${status}`);
    }

    // Update booking
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: status as BookingStatus,
        paymentStatus:
          status === "CONFIRMED"
            ? ("SUCCESS" as PaymentStatus)
            : (booking.paymentStatus as PaymentStatus),
      },
      include: {
        customer: true,
        vehicle: true,
      },
    });

    return updated;
  },

  // Cancel booking
  async cancelBooking(
    id: string,
    userId: string,
    userRole: string,
    reason?: string,
  ) {
    const booking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    // Check authorization
    if (booking.customerId !== userId && userRole !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    // Check if booking has already started
    if (booking.startDate < new Date()) {
      throw new Error("Cannot cancel booking that has already started");
    }

    // Check if already completed or cancelled
    if (["COMPLETED", "CANCELLED"].includes(booking.status)) {
      throw new Error(`Cannot cancel booking with status ${booking.status}`);
    }

    // Cancel booking
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: "CANCELLED",
        cancellationReason: reason,
        cancelledAt: new Date(),
      },
    });

    return updated;
  },

  // Get booking statistics
  async getBookingStats(userId: string, userRole: string) {
    const where: any = {};

    if (userRole === "CUSTOMER") {
      where.customerId = userId;
    } else if (userRole === "OWNER") {
      where.vehicle = { ownerId: userId };
    }

    const [total, completed, cancelled, pending] = await Promise.all([
      prisma.booking.count({ where }),
      prisma.booking.count({ where: { ...where, status: "COMPLETED" } }),
      prisma.booking.count({ where: { ...where, status: "CANCELLED" } }),
      prisma.booking.count({
        where: { ...where, status: { in: ["PENDING_PAYMENT", "CONFIRMED"] } },
      }),
    ]);

    return {
      total,
      completed,
      cancelled,
      pending,
    };
  },
};
