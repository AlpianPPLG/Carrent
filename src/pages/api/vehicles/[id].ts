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
    return sendError(res, "Invalid vehicle ID", 400);
  }

  if (req.method === "GET") {
    return handleGetVehicle(id, res);
  } else if (req.method === "PUT") {
    return handleUpdateVehicle(id, req, res);
  } else if (req.method === "DELETE") {
    return handleDeleteVehicle(id, req, res);
  } else {
    return sendError(res, "Method Not Allowed", 405);
  }
}

async function handleGetVehicle(vehicleId: string, res: NextApiResponse) {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
          },
        },
        bookings: {
          select: {
            id: true,
            startDate: true,
            endDate: true,
            status: true,
          },
          orderBy: { startDate: "desc" },
          take: 10,
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            reviewer: {
              select: {
                fullName: true,
                avatar: true,
              },
            },
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    if (!vehicle) {
      return sendError(res, "Vehicle not found", 404);
    }

    return sendSuccess(res, vehicle, "Vehicle retrieved successfully", 200);
  } catch (error) {
    console.error("Get vehicle error:", error);
    return sendError(res, "Failed to retrieve vehicle", 500);
  }
}

async function handleUpdateVehicle(
  vehicleId: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    // Verify auth
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    // Get vehicle
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      return sendError(res, "Vehicle not found", 404);
    }

    // Check ownership
    if (vehicle.ownerId !== payload.id) {
      return sendError(res, "You can only update your own vehicles", 403);
    }

    const {
      name,
      capacity,
      transmission,
      color,
      pricePerDay,
      pricePerWeek,
      pricePerMonth,
      status,
      description,
      features,
      images,
    } = req.body;

    // Update vehicle
    const updatedVehicle = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: {
        ...(name && { name }),
        ...(capacity && { capacity: parseInt(capacity) }),
        ...(transmission && { transmission }),
        ...(color && { color }),
        ...(pricePerDay && { pricePerDay: parseFloat(pricePerDay) }),
        ...(pricePerWeek && { pricePerWeek: parseFloat(pricePerWeek) }),
        ...(pricePerMonth && { pricePerMonth: parseFloat(pricePerMonth) }),
        ...(status && { status }),
        ...(description && { description }),
        ...(features && { features }),
        ...(images && { images }),
      },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return sendSuccess(
      res,
      updatedVehicle,
      "Vehicle updated successfully",
      200,
    );
  } catch (error) {
    console.error("Update vehicle error:", error);
    return sendError(res, "Failed to update vehicle", 500);
  }
}

async function handleDeleteVehicle(
  vehicleId: string,
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    // Verify auth
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    // Get vehicle
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      return sendError(res, "Vehicle not found", 404);
    }

    // Check ownership
    if (vehicle.ownerId !== payload.id && payload.role !== "ADMIN") {
      return sendError(res, "You can only delete your own vehicles", 403);
    }

    // Check if vehicle has active bookings
    const activeBookings = await prisma.booking.count({
      where: {
        vehicleId: vehicleId,
        status: { not: "CANCELLED" },
        endDate: { gte: new Date() },
      },
    });

    if (activeBookings > 0) {
      return sendError(res, "Cannot delete vehicle with active bookings", 409);
    }

    // Delete vehicle
    await prisma.vehicle.delete({
      where: { id: vehicleId },
    });

    return sendSuccess(res, null, "Vehicle deleted successfully", 200);
  } catch (error) {
    console.error("Delete vehicle error:", error);
    return sendError(res, "Failed to delete vehicle", 500);
  }
}
