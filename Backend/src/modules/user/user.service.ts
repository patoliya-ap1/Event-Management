import { prisma } from "../../config/db";
import bcrypt from "bcryptjs";

// Profile select (excludes password)
const profileSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  phone: true,
  bio: true,
  avatarColor: true,
  createdAt: true,
};

export const createUser = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  return prisma.user.create({
    data: { ...data, password: hashedPassword },
  });
};

export const loginUser = async (data: { email: string; password: string }) => {
  return prisma.user.findUnique({ where: { email: data.email } });
};

export const getUserByEmail = async (email: string) => {
  return prisma.user.findUnique({ where: { email } });
};

export const getAllUsers = async () => {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getUsersCount = async () => {
  return prisma.user.count();
};

export const getUserById = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: profileSelect,
  });
};

// Admin profile with full stats
export const getAdminProfileWithStats = async (id: string) => {
  const [user, bookingCount, eventCount, userCount, recentBookings] =
    await Promise.all([
      prisma.user.findUnique({ where: { id }, select: profileSelect }),
      prisma.booking.count(),
      prisma.event.count(),
      prisma.user.count(),
      prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user:  { select: { name: true, email: true } },
          event: { select: { title: true, date: true } },
        },
      }),
    ]);

  return {
    ...user,
    stats: {
      totalBookings: bookingCount,
      totalEvents:   eventCount,
      totalUsers:    userCount,
    },
    recentBookings,
  };
};

export const updateUser = async (
  id: string,
  data: Partial<{
    name: string;
    email: string;
    password: string;
    phone: string;
    bio: string;
    avatarColor: string;
  }>,
) => {
  const payload = { ...data };
  if (payload.password) {
    payload.password = await bcrypt.hash(payload.password, 10);
  }

  return prisma.user.update({
    where: { id },
    data: payload,
    select: profileSelect,
  });
};

export const deleteUser = async (id: string) => {
  return prisma.user.delete({ where: { id } });
};
