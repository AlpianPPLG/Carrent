import { NextApiRequest, NextApiResponse } from "next";
import { verifyAuthRequest } from "@/lib/auth";
import { bookingService } from "@/services/bookingService";
import { sendSuccess, sendError } from "@/lib/api-response";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return sendError(res, "Method not allowed", 405);
  }

  try {
    const authResult = verifyAuthRequest(req);
    if (!authResult) {
      return sendError(res, "Unauthorized", 401);
    }

    const stats = await bookingService.getBookingStats(
      authResult.id,
      authResult.role,
    );

    return sendSuccess(res, stats, "Stats fetched successfully");
  } catch (error: any) {
    console.error("Error fetching booking stats:", error);
    return sendError(res, error.message || "Internal server error", 500);
  }
}
