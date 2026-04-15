import { Router } from "express";
import * as userController from "./user.controller";
import { authMiddleware, requireRole } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validation.middleware";
import {
  createUserSchema,
  loginUserSchema,
  updateUserSchema,
  userIdParamSchema,
} from "./user.validation";

const router = Router();

// ── Auth routes ──────────────────────────────────────────
router.post("/auth/register", validate(createUserSchema), userController.createUser);
router.post("/auth/login",    validate(loginUserSchema),  userController.loginUser);
router.get("/auth/logout",                                userController.logoutUser);
router.get("/auth/me",        authMiddleware,             userController.getCurrentUser);

// ── Analytics ────────────────────────────────────────────
router.get(
  "/analytics/user-count",
  authMiddleware, requireRole("ADMIN"),
  userController.getUsersCount,
);

// ── Admin profile with stats ─────────────────────────────
router.get(
  "/admin/profile",
  authMiddleware, requireRole("ADMIN"),
  userController.getAdminProfile,
);

// ── Change password ──────────────────────────────────────
router.put(
  "/admin/change-password",
  authMiddleware,
  userController.changePassword,
);

// ── Admin — all users list ────────────────────────────────
router.get("/", authMiddleware, requireRole("ADMIN"), userController.getUsers);

// ── CRUD ─────────────────────────────────────────────────
router.get(
  "/:id",
  authMiddleware, validate(userIdParamSchema, "params"),
  userController.getUser,
);
router.put(
  "/:id",
  authMiddleware,
  validate(userIdParamSchema, "params"),
  validate(updateUserSchema),
  userController.updateUser,
);
router.delete(
  "/:id",
  authMiddleware, requireRole("ADMIN"),
  validate(userIdParamSchema, "params"),
  userController.deleteUser,
);

export default router;
