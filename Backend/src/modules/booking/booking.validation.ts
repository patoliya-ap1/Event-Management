import { z } from "zod";

export const createBookingSchema = z.object({
  eventId: z.string().uuid("Invalid event id"),
  seats: z.number().int("Seats must be an integer").positive("Seats must be at least 1"),
});

export const bookingIdParamSchema = z.object({
  id: z.string().uuid("Invalid booking id"),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid("Invalid user id"),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]),
});
