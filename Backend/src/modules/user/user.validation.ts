import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});


export const loginUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const updateUserSchema = z.object({
  name:        z.string().min(2).optional(),
  email:       z.string().email().optional(),
  password:    z.string().min(6).optional(),
  phone:       z.string().optional(),
  bio:         z.string().max(300).optional(),
  avatarColor: z.string().optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required for update",
});

export const userIdParamSchema = z.object({
  id: z.string().uuid("Invalid user id"),
});