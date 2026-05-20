import { prisma } from "@/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";
import { VehicleType, VehicleStatus } from "@prisma/client";
import { Transmission } from "@/types/vehicle";

interface CreateVehicleData {
  name: string;
  type: string;
  capacity: number;
  plate: string;
  year: number;
  transmission?: string;
  color?: string;
  pricePerDay: number;
  pricePerWeek?: number;
  pricePerMonth?: number;
  description?: string;
  features?: string[];
  images?: string[];
}

interface UpdateVehicleData extends Partial<CreateVehicleData> {
  status?: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
}

export const vehicleService = {
  // Create vehicle
  async createVehicle(ownerId: string, data: CreateVehicleData) {
    // Check if plate already exists
    const existing = await prisma.vehicle.findUnique({
      where: { plate: data.plate },
    });

    if (existing) {
      throw new Error("Vehicle with this plate already exists");
    }

    // Create vehicle
    const vehicle = await prisma.vehicle.create({
      data: {
        ownerId,
        name: data.name,
        type: data.type as VehicleType,
        capacity: data.capacity,
        plate: data.plate,
        year: data.year,
        transmission: data.transmission as Transmission,
        color: data.color,
        pricePerDay: data.pricePerDay,
        pricePerWeek: data.pricePerWeek,
        pricePerMonth: data.pricePerMonth,
        description: data.description,
        features: data.features || [],
        images: data.images || [],
      },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            avatar: true,
          },
        },
      },
    });

    return vehicle;
  },

  // Get vehicle by ID with details
  async getVehicleById(id: string) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            avatar: true,
            verified: true,
          },
        },
        bookings: {
          where: {
            status: { in: ["CONFIRMED", "COMPLETED"] },
          },
          select: {
            id: true,
            startDate: true,
            endDate: true,
            totalPrice: true,
          },
          take: 5,
          orderBy: { createdAt: "desc" },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            reviewer: {
              select: {
                fullName: true,
                avatar: true,
              },
            },
          },
          take: 5,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!vehicle) {
      throw new Error("Vehicle not found");
    }

    // Calculate average rating
    const avgRating =
      vehicle.reviews.length > 0
        ? (
            vehicle.reviews.reduce((sum, r) => sum + r.rating, 0) /
            vehicle.reviews.length
          ).toFixed(1)
        : 0;

    return {
      ...vehicle,
      averageRating: avgRating,
      reviewCount: vehicle.reviews.length,
    };
  },

  // List vehicles with filtering
  async listVehicles(
    page: number = 1,
    limit: number = 10,
    filters?: {
      type?: string;
      status?: string;
      ownerId?: string;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
    },
  ) {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filters?.type) where.type = filters.type;
    if (filters?.status) where.status = filters.status;
    else where.status = "ACTIVE"; // Default filter

    if (filters?.ownerId) where.ownerId = filters.ownerId;

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { plate: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    if (filters?.minPrice || filters?.maxPrice) {
      where.pricePerDay = {
        ...(filters.minPrice && { gte: filters.minPrice }),
        ...(filters.maxPrice && { lte: filters.maxPrice }),
      };
    }

    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        skip,
        take: limit,
        include: {
          owner: {
            select: {
              id: true,
              fullName: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              bookings: true,
              reviews: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.vehicle.count({ where }),
    ]);

    // Calculate average ratings
    const vehiclesWithRatings = vehicles.map((v) => ({
      ...v,
      averageRating: 0, // Calculate if needed
    }));

    return {
      vehicles: vehiclesWithRatings,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  // Update vehicle
  async updateVehicle(id: string, ownerId: string, data: UpdateVehicleData) {
    // Check ownership
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
    });

    if (!vehicle) {
      throw new Error("Vehicle not found");
    }

    if (vehicle.ownerId !== ownerId) {
      throw new Error("You can only update your own vehicles");
    }

    // Check if plate is being changed to an existing plate
    if (data.plate && data.plate !== vehicle.plate) {
      const existing = await prisma.vehicle.findUnique({
        where: { plate: data.plate },
      });

      if (existing) {
        throw new Error("Vehicle with this plate already exists");
      }
    }

    // Update vehicle
    const updated = await prisma.vehicle.update({
      where: { id },
      data: {
        name: data.name,
        type: data.type as VehicleType,
        capacity: data.capacity,
        plate: data.plate,
        year: data.year,
        transmission: data.transmission as Transmission,
        color: data.color,
        pricePerDay: data.pricePerDay,
        pricePerWeek: data.pricePerWeek,
        pricePerMonth: data.pricePerMonth,
        description: data.description,
      },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    return updated;
  },

  // Delete vehicle
  async deleteVehicle(id: string, userId: string, userRole: string) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
    });

    if (!vehicle) {
      throw new Error("Vehicle not found");
    }

    // Check ownership or admin role
    if (vehicle.ownerId !== userId && userRole !== "ADMIN") {
      throw new Error("You can only delete your own vehicles");
    }

    // Check for active bookings
    const activeBookings = await prisma.booking.count({
      where: {
        vehicleId: id,
        status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
      },
    });

    if (activeBookings > 0) {
      throw new Error("Cannot delete vehicle with active bookings");
    }

    // Delete vehicle
    await prisma.vehicle.delete({
      where: { id },
    });

    return { message: "Vehicle deleted successfully" };
  },

  // Check vehicle availability
  async checkAvailability(
    vehicleId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<boolean> {
    const conflict = await prisma.booking.findFirst({
      where: {
        vehicleId,
        status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
        OR: [
          {
            startDate: { lt: endDate },
            endDate: { gt: startDate },
          },
        ],
      },
    });

    return !conflict;
  },

  // Get vehicle stats (for owner dashboard)
  async getVehicleStats(ownerId: string) {
    const vehicles = await prisma.vehicle.findMany({
      where: { ownerId },
      select: {
        id: true,
        name: true,
        pricePerDay: true,
        bookings: {
          where: {
            status: "COMPLETED",
          },
        },
      },
    });

    const stats = {
      totalVehicles: vehicles.length,
      totalBookings: vehicles.reduce((sum, v) => sum + v.bookings.length, 0),
      totalEarnings: vehicles.reduce(
        (sum, v) =>
          sum + v.bookings.reduce((bSum, b) => bSum + Number(b.totalPrice), 0),
        0,
      ),
    };

    return stats;
  },
};
