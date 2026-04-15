import { Router } from "express";
import * as controller from "./booking.controller";
import { validate } from "../../middleware/validation.middleware";
import {
  bookingIdParamSchema,
  createBookingSchema,
  updateBookingStatusSchema,
  userIdParamSchema,
} from "./booking.validation";
import { authMiddleware, requireRole } from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authMiddleware, validate(createBookingSchema), controller.createBooking);
router.get(
  "/analytics/booking-count",
  authMiddleware,
  requireRole("ADMIN"),
  controller.getBookingCount,
);
router.get("/", authMiddleware, requireRole("ADMIN"), controller.getBooking);
router.get("/me", authMiddleware, controller.getMyBookings);
router.get(
  "/:id",
  authMiddleware,
  validate(userIdParamSchema, "params"),
  controller.getBookingByUser,
);
router.delete(
  "/:id",
  authMiddleware,
  requireRole("ADMIN"),
  validate(bookingIdParamSchema, "params"),
  controller.deleteBooking,
);
router.patch(
  "/:id/cancel",
  authMiddleware,
  validate(bookingIdParamSchema, "params"),
  controller.cancelBooking,
);
router.patch(
  "/:id/status",
  authMiddleware,
  requireRole("ADMIN"),
  validate(bookingIdParamSchema, "params"),
  validate(updateBookingStatusSchema),
  controller.updateStatus,
);

export default router;
