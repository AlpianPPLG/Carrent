import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { hashPassword, generateToken } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

type RegisterBody = {
  email: string;
  password: string;
  fullName?: string;
  role?: "CUSTOMER" | "OWNER" | "ADMIN" | "DRIVER";
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return sendError(res, "Method Not Allowed", 405);
  }

  const {
    email,
    password,
    fullName = "User",
    role = "CUSTOMER",
  } = req.body as RegisterBody;

  // Validation
  if (!email || !password) {
    return sendError(res, "Email and password are required", 400);
  }

  if (password.length < 6) {
    return sendError(res, "Password must be at least 6 characters", 400);
  }

  try {
    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return sendError(res, "User already exists", 409);
    }

    // Hash password
    const hashed = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        fullName,
        role,
        verified: false,
      },
      select: { id: true, email: true, fullName: true, role: true },
    });

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return sendSuccess(
      res,
      { user, token },
      "User registered successfully",
      201,
    );
  } catch (error) {
    console.error("Register error:", error);
    return sendError(res, "Internal server error", 500);
  }
}
