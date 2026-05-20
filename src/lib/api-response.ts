import { NextApiResponse } from "next";

export interface ApiResponseData<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any;
}

export function sendSuccess<T = any>(
  res: NextApiResponse,
  data: T,
  message = "Operation successful",
  statusCode = 200
) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(
  res: NextApiResponse,
  message = "An error occurred",
  statusCode = 500,
  errors: any = null
) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
