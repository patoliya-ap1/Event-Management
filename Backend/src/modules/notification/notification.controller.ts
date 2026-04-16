import { Response } from "express";
import { AuthRequest } from "../../middleware/auth.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import * as service from "./notification.service";
import { success } from "../../utils/apiResponse";
import { AppError } from "../../utils/AppError";

export const getUserNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) throw new AppError("Unauthorized", 401, "UNAUTHORIZED");

  const notifications = await service.getNotificationsByUserId(req.userId);
  return res.status(200).json(success(notifications));
});

export const markNotificationAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) throw new AppError("Unauthorized", 401, "UNAUTHORIZED");

  await service.markAsRead(req.params.id, req.userId);
  return res.status(200).json(success(null, "Notification marked as read"));
});
