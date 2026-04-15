import { Request, Response } from "express";
import * as userService from "./user.service";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { AuthRequest } from "../../middleware/auth.middleware";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";
import { success } from "../../utils/apiResponse";

const JWT_SECRET = process.env.JWT_SECRET as string;

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
  maxAge: 1 * 24 * 60 * 60 * 1000,
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const existingUser = await userService.getUserByEmail(req.body.email);
  if (existingUser) {
    throw new AppError("User already exists with this email", 409, "USER_ALREADY_EXISTS");
  }
  const user = await userService.createUser(req.body);
  return res.status(201).json(
    success({ id: user.id, name: user.name, email: user.email, role: user.role }, "User created successfully"),
  );
});

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  if (!JWT_SECRET) throw new AppError("JWT secret is not configured", 500, "JWT_CONFIG_MISSING");

  const user = await userService.loginUser(req.body);
  if (!user) throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");

  const isPasswordMatch = await bcrypt.compare(req.body.password, user.password);
  if (!isPasswordMatch) throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");

  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: "24h" });

  res.cookie("token", token, getCookieOptions());
  return res.status(200).json(
    success({ user: { id: user.id, name: user.name, email: user.email, role: user.role } }, "Login success"),
  );
});

export const logoutUser = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie("token", getCookieOptions());
  return res.status(200).json(success(null, "Logout success"));
});

export const getCurrentUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) throw new AppError("Authentication required", 401, "UNAUTHORIZED");
  const user = await userService.getUserById(req.userId);
  if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
  return res.status(200).json(success({ user }));
});

export const getUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await userService.getAllUsers();
  return res.status(200).json(success(users));
});

export const getUsersCount = asyncHandler(async (_req: Request, res: Response) => {
  const users = await userService.getUsersCount();
  return res.status(200).json(success({ count: users }));
});

export const getUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.role !== "ADMIN" && req.userId !== req.params.id) {
    throw new AppError("You can only view your own profile", 403, "FORBIDDEN");
  }
  const user = await userService.getUserById(req.params.id);
  if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
  return res.status(200).json(success(user));
});

// ── Admin profile with stats ─────────────────────────────
export const getAdminProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) throw new AppError("Authentication required", 401, "UNAUTHORIZED");
  const profile = await userService.getAdminProfileWithStats(req.userId);
  if (!profile) throw new AppError("Profile not found", 404, "USER_NOT_FOUND");
  return res.status(200).json(success(profile));
});

// ── Update profile (name, email, phone, bio, avatarColor) ─
export const updateUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.role !== "ADMIN" && req.userId !== req.params.id) {
    throw new AppError("You can only update your own profile", 403, "FORBIDDEN");
  }
  const user = await userService.updateUser(req.params.id, req.body);
  return res.status(200).json(success(user, "Profile updated successfully"));
});

// ── Change password ──────────────────────────────────────
export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) throw new AppError("Authentication required", 401, "UNAUTHORIZED");

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new AppError("Both currentPassword and newPassword are required", 400, "VALIDATION_ERROR");
  }
  if (newPassword.length < 6) {
    throw new AppError("New password must be at least 6 characters", 400, "VALIDATION_ERROR");
  }

  // Fetch full user record (with password)
  const fullUser = await userService.loginUser({ email: "", password: "" });
  const userRecord = await (async () => {
    const u = await import("../../config/db").then(({ prisma }) =>
      prisma.user.findUnique({ where: { id: req.userId } }),
    );
    return u;
  })();

  if (!userRecord) throw new AppError("User not found", 404, "USER_NOT_FOUND");

  const isMatch = await bcrypt.compare(currentPassword, userRecord.password);
  if (!isMatch) throw new AppError("Current password is incorrect", 400, "INVALID_PASSWORD");

  await userService.updateUser(req.userId!, { password: newPassword });
  return res.status(200).json(success(null, "Password changed successfully"));
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  await userService.deleteUser(req.params.id);
  return res.status(200).json(success(null, "User deleted"));
});
