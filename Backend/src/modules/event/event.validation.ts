import { z } from "zod";

export const createEventSchema = z.object({
  title:    z.string().min(3),
  location: z.string().min(2),
  category: z.string().min(2),
  date:     z.string().datetime(),
  capacity: z.number().int().positive(),
  price:    z.number().nonnegative().default(0),
  imageUrl: z.string().url().nullable().optional(), // Cloudinary URL
});

export const updateEventSchema = createEventSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: "At least one field is required for update" },
);

export const eventIdParamSchema = z.object({
  id: z.string().uuid("Invalid event id"),
});