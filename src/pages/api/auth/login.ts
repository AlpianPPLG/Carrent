import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { comparePassword, generateToken } from "@/lib/auth";
import { sendSuccess, sendError } from "@/lib/api-response";

type LoginBody = {
  email: string;
  password: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return sendError(res, "Method Not Allowed", 405);
  }

  const { email, password } = req.body as LoginBody;

  // Validation
  if (!email || !password) {
    return sendError(res, "Email and password are required", 400);
  }

  try {
    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return sendError(res, "Invalid email or password", 401);
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return sendError(res, "Invalid email or password", 401);
    }

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user;

    return sendSuccess(
      res,
      { token, user: userWithoutPassword },
      "Login successful",
      200,
    );
  } catch (error) {
    console.error("Login error:", error);
    return sendError(res, "Internal server error", 500);
  }
}
