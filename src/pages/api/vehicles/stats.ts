import { NextApiRequest, NextApiResponse } from "next";
import { verifyAuthRequest } from "@/lib/auth";
import { vehicleService } from "@/services/vehicleService";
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

    // Only owners can see their vehicle stats
    if (authResult.role !== "OWNER" && authResult.role !== "ADMIN") {
      return sendError(res, "Forbidden", 403);
    }

    const stats = await vehicleService.getVehicleStats(authResult.id);

    return sendSuccess(res, stats, "Vehicle stats fetched successfully");
  } catch (error: any) {
    console.error("Error fetching vehicle stats:", error);
    return sendError(res, error.message || "Internal server error", 500);
  }
}
