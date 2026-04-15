import { prisma } from "../../config/db";
import { AppError } from "../../utils/AppError";

export const createEvent = async (data: any) => {
  return prisma.event.create({
    data: {
      ...data,
      date: new Date(data.date),
    },
  });
};

export const getEvents = async (query: any) => {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 50);
  const skip = (page - 1) * limit;

  return prisma.event.findMany({
    where: {
      category: query.category || undefined,
      location: query.location || undefined,
      title: query.search
        ? {
            contains: String(query.search),
            mode: "insensitive",
          }
        : undefined,
      date: query.upcoming === "true" ? { gte: new Date() } : undefined,
    },
    include: {
      bookings: {
        where: {
          status: {
            in: ["PENDING", "APPROVED"],
          },
        },
        select: {
          seats: true,
        },
      },
    },
    orderBy: { date: "asc" },
    skip,
    take: limit,
  });
};

import { v2 as cloudinary } from "cloudinary";

export const updateEvents = async (eventId: string, dataForUpdate: any) => {
  const existingEvent = await prisma.event.findUnique({
    where: { id: eventId },
  });
  if (!existingEvent) {
    throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");
  }

  // Delete old image from Cloudinary if a new one is uploaded
  if (dataForUpdate.imageUrl && existingEvent.imageUrl && dataForUpdate.imageUrl !== existingEvent.imageUrl) {
    try {
      // Cloudinary URL usually looks like: .../upload/v123456/eventhub/events/xyz.jpg
      const parts = existingEvent.imageUrl.split("/upload/");
      if (parts.length > 1) {
        const publicId = parts[1].replace(/^v\d+\//, "").split(".")[0];
        await cloudinary.uploader.destroy(publicId);
      }
    } catch (err) {
      console.error("Failed to delete old image from Cloudinary:", err);
    }
  }

  const payload = {
    ...dataForUpdate,
    date: dataForUpdate.date ? new Date(dataForUpdate.date) : undefined,
  };

  return prisma.event.update({
    where: {
      id: eventId,
    },
    data: payload,
  });
};

export const getEventsCount = async (query: any) => {
  return prisma.event.count();
};

export const deleteEvents = async (params: any) => {
  const existingEvent = await prisma.event.findUnique({
    where: { id: params.id },
  });
  if (!existingEvent) {
    throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");
  }

  if (existingEvent.imageUrl) {
    try {
      const parts = existingEvent.imageUrl.split("/upload/");
      if (parts.length > 1) {
        const publicId = parts[1].replace(/^v\d+\//, "").split(".")[0];
        await cloudinary.uploader.destroy(publicId);
      }
    } catch (err) {
      console.error("Failed to delete event image from Cloudinary:", err);
    }
  }

  return prisma.event.delete({
    where: {
      id: params.id,
    },
  });
};
