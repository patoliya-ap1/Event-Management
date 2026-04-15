import { prisma } from "../../config/db";
import { AppError } from "../../utils/AppError";

export const createBooking = async (data: any) => {
  const requestedSeats = Number(data.seats ?? 1);
  if (!Number.isInteger(requestedSeats) || requestedSeats <= 0) {
    throw new AppError("Seats must be at least 1", 400, "INVALID_SEAT_COUNT");
  }

  const event = await prisma.event.findUnique({
    where: { id: data.eventId },
    include: {
      bookings: {
        where: {
          status: {
            in: ["PENDING", "APPROVED"],
          },
        },
      },
    },
  });

  if (!event) {
    throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");
  }

  const bookedSeats = event.bookings.reduce(
    (total, booking) => total + (booking.seats ?? 1),
    0,
  );
  const availableSeats = event.capacity - bookedSeats;

  if (availableSeats <= 0) {
    throw new AppError("Event is full", 400, "EVENT_FULL");
  }

  if (requestedSeats > availableSeats) {
    throw new AppError(
      `Only ${availableSeats} seat(s) left. Please reduce booking seats.`,
      400,
      "INSUFFICIENT_CAPACITY",
    );
  }

  return prisma.booking.create({
    data: {
      ...data,
      seats: requestedSeats,
    },
  });
};

export const getBooking = async (query: any) => {
  return prisma.booking.findMany({
    where: {
      status: query.status || undefined,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      event: {
        select: {
          id: true,
          title: true,
          location: true,
          date: true,
          category: true,
          capacity: true,
        },
      },
    },
  });
};

export const getBookingCount = async (query: any) => {
  return prisma.booking.count();
};

export const getBookingByUser = async (params: any) => {
  return prisma.booking.findMany({
    where: {
      userId: params.id,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      event: {
        select: {
          id: true,
          title: true,
          location: true,
          date: true,
          category: true,
          capacity: true,
        },
      },
    },
  });
};

export const deleteBookingById = async (params: any) => {
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
  });
  if (!booking) {
    throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
  }

  return prisma.booking.delete({
    where: { id: params.id },
  });
};

export const updateBookingStatus = async (id: string, status: any) => {
  const booking = await prisma.booking.findUnique({
    where: { id },
  });
  if (!booking) {
    throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
  }

  return prisma.booking.update({
    where: { id },
    data: { status },
  });
};

export const cancelBooking = async (id: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id },
  });
  if (!booking) {
    throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
  }

  return prisma.booking.update({
    where: { id },
    data: { status: "CANCELLED" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      event: {
        select: {
          id: true,
          title: true,
          location: true,
          date: true,
          category: true,
          capacity: true,
        },
      },
    },
  });
};

export const getBookingById = async (id: string) => {
  return prisma.booking.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      event: {
        select: {
          id: true,
          title: true,
          location: true,
          date: true,
          category: true,
          capacity: true,
        },
      },
    },
  });
};
