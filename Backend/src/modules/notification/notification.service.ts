import { prisma } from "../../config/db";

export const getNotificationsByUserId = async (userId: string) => {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

export const markAsRead = async (id: string, userId: string) => {
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
};

export const createNotification = async (data: { userId: string; message: string; type: string }) => {
  return prisma.notification.create({
    data,
  });
};
