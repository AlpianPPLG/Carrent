import { NextApiRequest, NextApiResponse } from "next";
import { verifyAuthRequest } from "@/lib/auth";
import { paymentService } from "@/services/paymentService";
import { sendSuccess, sendError } from "@/lib/api-response";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return sendError(res, "Method not allowed", 405);
  }

  try {
    const authResult = verifyAuthRequest(req);
    if (!authResult) {
      return sendError(res, "Unauthorized", 401);
    }

    // Only owners can see their revenue stats
    if (authResult.role !== "OWNER" && authResult.role !== "ADMIN") {
      return sendError(res, "Forbidden", 403);
    }

    const stats = await paymentService.getRevenueStats(authResult.id);

    return sendSuccess(res, stats, "Revenue stats fetched successfully");
  } catch (error: any) {
    console.error("Error fetching revenue stats:", error);
    return sendError(res, error.message || "Internal server error", 500);
  }
}
