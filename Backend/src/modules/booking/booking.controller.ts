import { Request, Response } from "express";
import * as service from "./booking.service";
import { success } from "../../utils/apiResponse";
import type { AuthRequest } from "../../middleware/auth.middleware";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendInvoiceEmail } from "../../utils/sendInvoice";
import { sendCancellationEmail } from "../../utils/sendCancellation";
import { sendApprovalEmail } from "../../utils/sendApproval";
import * as notificationService from "../notification/notification.service";

export const createBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    throw new AppError("Authentication required", 401, "UNAUTHORIZED");
  }

  const booking = await service.createBooking({
    eventId: req.body.eventId,
    seats: req.body.seats,
    userId: req.userId,
  });

  // Fire off the email in the background
  sendInvoiceEmail(booking);

  return res.status(201).json(success(booking, "Booking created successfully"));
});

export const getBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await service.getBooking(req.query);
  return res.status(200).json(success(booking));
});

export const getBookingCount = asyncHandler(async (req: Request, res: Response) => {
  const booking = await service.getBookingCount(req.query);
  return res.status(200).json(success({ count: booking }));
});



export const getBookingByUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.role !== "ADMIN" && req.userId !== req.params.id) {
    throw new AppError("Not allowed to view these bookings", 403, "FORBIDDEN");
  }

  const booking = await service.getBookingByUser(req.params);
  return res.status(200).json(success(booking));
});

export const getMyBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    throw new AppError("Authentication required", 401, "UNAUTHORIZED");
  }

  const booking = await service.getBookingByUser({ id: req.userId });
  return res.status(200).json(success(booking));
});

export const deleteBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await service.deleteBookingById(req.params);
  return res.status(200).json(success(booking, "Booking deleted successfully"));
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const booking = await service.updateBookingStatus(
    req.params.id,
    req.body.status,
  );

  if (req.body.status === "APPROVED") {
    // Send email
    sendApprovalEmail(booking);

    // Create in-app notification
    notificationService.createNotification({
      userId: booking.userId,
      type: "booking_approved",
      message: `Your booking for ${booking.event.title} has been approved!`,
    }).catch(err => console.error("Failed to create notification:", err));
  }

  return res.status(200).json(success(booking, "Booking status updated"));
});

export const cancelBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await service.getBookingById(req.params.id);
  if (!booking) {
    throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
  }

  if (req.role !== "ADMIN" && booking.userId !== req.userId) {
    throw new AppError("Not allowed to cancel this booking", 403, "FORBIDDEN");
  }

  const cancelledBooking = await service.cancelBooking(req.params.id);

  // Fire off the cancellation email in the background
  sendCancellationEmail(cancelledBooking);

  return res.status(200).json(success(cancelledBooking, "Booking cancelled"));
});
