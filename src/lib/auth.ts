import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextApiRequest } from "next";

const JWT_SECRET =
  process.env.JWT_SECRET ||
  "carrent-super-secret-jwt-key-2026-development-use-12345";

export interface TokenPayload {
  id: string;
  email: string;
  role: "CUSTOMER" | "OWNER" | "ADMIN" | "DRIVER";
}

/**
 * Hash a plain text password.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

/**
 * Compare plain text password with its hashed version.
 */
export async function comparePassword(
  password: string,
  hashed: string,
): Promise<boolean> {
  return bcrypt.compare(password, hashed);
}

/**
 * Generate a JWT token valid for 7 days.
 */
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

/**
 * Verify a JWT token and return the payload.
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Extract and verify authorization token from Next.js API requests.
 */
export function verifyAuthRequest(req: NextApiRequest): TokenPayload | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.split(" ")[1];
  return verifyToken(token);
}
