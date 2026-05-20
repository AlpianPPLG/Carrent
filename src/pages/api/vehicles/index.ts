import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { verifyAuthRequest } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "GET") {
    return handleGetVehicles(req, res);
  } else if (req.method === "POST") {
    return handleCreateVehicle(req, res);
  } else {
    return sendError(res, "Method Not Allowed", 405);
  }
}

async function handleGetVehicles(req: NextApiRequest, res: NextApiResponse) {
  try {
    const {
      page = "1",
      limit = "10",
      type,
      status = "ACTIVE",
      search,
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const where: any = { status: status as string };

    if (type) {
      where.type = type as string;
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { description: { contains: search as string } },
      ];
    }

    // Get vehicles with owner info
    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        include: {
          owner: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
        },
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
      }),
      prisma.vehicle.count({ where }),
    ]);

    return sendSuccess(
      res,
      {
        vehicles,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
      "Vehicles retrieved successfully",
      200,
    );
  } catch (error) {
    console.error("Get vehicles error:", error);
    return sendError(res, "Failed to retrieve vehicles", 500);
  }
}

async function handleCreateVehicle(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Verify auth
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    // Only OWNER can create vehicles
    if (payload.role !== "OWNER") {
      return sendError(res, "Only fleet owners can create vehicles", 403);
    }

    const {
      name,
      type,
      capacity,
      transmission,
      plate,
      year,
      color,
      pricePerDay,
      pricePerWeek,
      pricePerMonth,
      description,
      features,
      images,
    } = req.body;

    // Validation
    if (!name || !type || !capacity || !plate || !year || !pricePerDay) {
      return sendError(res, "Missing required fields", 400);
    }

    // Check if plate already exists
    const existingPlate = await prisma.vehicle.findUnique({
      where: { plate },
    });

    if (existingPlate) {
      return sendError(res, "Vehicle with this plate already exists", 409);
    }

    // Create vehicle
    const vehicle = await prisma.vehicle.create({
      data: {
        ownerId: payload.id,
        name,
        type,
        capacity: parseInt(capacity),
        transmission: transmission || "AUTOMATIC",
        plate,
        year: parseInt(year),
        color,
        pricePerDay: parseFloat(pricePerDay),
        pricePerWeek: pricePerWeek ? parseFloat(pricePerWeek) : null,
        pricePerMonth: pricePerMonth ? parseFloat(pricePerMonth) : null,
        status: "ACTIVE",
        description,
        features,
        images,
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

    return sendSuccess(res, vehicle, "Vehicle created successfully", 201);
  } catch (error) {
    console.error("Create vehicle error:", error);
    return sendError(res, "Failed to create vehicle", 500);
  }
}
