import { ZodSchema } from "zod";
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const validate =
  (schema: ZodSchema, source: "body" | "params" | "query" = "body") =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = await schema.parseAsync(req[source]);
      req[source] = validated;
      next();
    } catch (err: any) {
      next(new AppError("Validation failed", 400, "VALIDATION_ERROR", err.errors));
    }
  };