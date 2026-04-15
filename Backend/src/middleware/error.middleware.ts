import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError";
import { error } from "../utils/apiResponse";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return res
      .status(err.statusCode)
      .json(error(err.message, err.statusCode, err.code, err.details));
  }

  // =========================
  // ✅ ZOD VALIDATION ERROR
  // =========================
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));

    return res
      .status(400)
      .json(error("Validation failed", 400, "VALIDATION_ERROR", formattedErrors));
  }

  // =========================
  // ✅ PRISMA KNOWN ERRORS
  // =========================
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        return res
          .status(409)
          .json(error("Duplicate field value", 409, err.code, err.meta));

      case "P2025":
        return res.status(404).json(error("Record not found", 404, err.code));

      case "P2003":
        return res
          .status(400)
          .json(error("Foreign key constraint failed", 400, err.code));

      default:
        return res.status(400).json(error(err.message, 400, err.code));
    }
  }

  // =========================
  // ✅ PRISMA VALIDATION ERROR
  // =========================
  if (err instanceof Prisma.PrismaClientValidationError) {
    return res
      .status(400)
      .json(error("Invalid request data", 400, "PRISMA_VALIDATION"));
  }

  if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
    return res.status(401).json(error("Invalid or expired token", 401, "UNAUTHORIZED"));
  }

  // =========================
  // ✅ GENERIC ERROR
  // =========================
  return res
    .status(500)
    .json(error(err.message || "Internal Server Error", 500, "INTERNAL_SERVER_ERROR"));
};
