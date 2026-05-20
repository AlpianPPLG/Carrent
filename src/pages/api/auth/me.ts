import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { verifyAuthRequest } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return sendError(res, "Method Not Allowed", 405);
  }

  try {
    // Verify JWT from Authorization header
    const payload = verifyAuthRequest(req);
    if (!payload) {
      return sendError(res, "Unauthorized", 401);
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        phone: true,
        verified: true,
        avatar: true,
        address: true,
        city: true,
        province: true,
        zipCode: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return sendError(res, "User not found", 404);
    }

    return sendSuccess(res, user, "User retrieved successfully", 200);
  } catch (error) {
    console.error("Get current user error:", error);
    return sendError(res, "Internal server error", 500);
  }
}
