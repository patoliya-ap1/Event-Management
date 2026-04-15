import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { DecodedToken } from "../utils/type";
import { AppError } from "../utils/AppError";

export type AuthRequest = Request & {
  userId?: string;
  role?: string;
};

const JWT_SECRET = process.env.JWT_SECRET;

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!JWT_SECRET) {
      throw new AppError("JWT secret is not configured", 500, "JWT_CONFIG_MISSING");
    }

    const token = req.cookies?.token;

    if (!token) {
      throw new AppError("Authentication token required", 401, "TOKEN_REQUIRED");
    }

    const decodedToken = jwt.verify(token, JWT_SECRET) as DecodedToken;

    req.userId = decodedToken.userId;
    req.role = decodedToken.role;

    if (!req.userId || !req.role) {
      throw new AppError("Invalid token payload", 401, "INVALID_TOKEN_PAYLOAD");
    }

    next();
  } catch (error: any) {
    next(error);
  }
};

export const requireRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.role) {
      return next(new AppError("Authentication required", 401, "UNAUTHORIZED"));
    }

    if (!roles.includes(req.role)) {
      return next(new AppError("You are not authorized", 403, "FORBIDDEN"));
    }

    next();
  };
};
