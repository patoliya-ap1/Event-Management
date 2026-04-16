import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import * as controller from "./notification.controller";

const router = Router();

router.use(authMiddleware); // Make sure user is logged in
router.get("/", controller.getUserNotifications);
router.patch("/:id/read", controller.markNotificationAsRead);

export default router;
