import { Router } from "express";
import * as controller from "./event.controller";
import { validate } from "../../middleware/validation.middleware";
import {
  createEventSchema,
  eventIdParamSchema,
  updateEventSchema,
} from "./event.validation";
import { authMiddleware, requireRole } from "../../middleware/auth.middleware";

const router = Router();

router.post(
  "/",
  authMiddleware,
  requireRole("ADMIN"),
  validate(createEventSchema),
  controller.createEvent,
);

router.get("/", controller.getEvents);
router.put(
  "/:id",
  authMiddleware,
  requireRole("ADMIN"),
  validate(eventIdParamSchema, "params"),
  validate(updateEventSchema),
  controller.updateEvents,
);
router.get(
  "/analytics/event-count",
  authMiddleware,
  requireRole("ADMIN"),
  controller.getEventsCountNum,
);
router.delete(
  "/:id",
  authMiddleware,
  requireRole("ADMIN"),
  validate(eventIdParamSchema, "params"),
  controller.deleteEvents,
);

export default router;
