import { prisma } from "../../config/db";
import { AppError } from "../../utils/AppError";

export const createBooking = async (data: any) => {
  const requestedSeats = Number(data.seats ?? 1);
  if (!Number.isInteger(requestedSeats) || requestedSeats <= 0) {
    throw new AppError("Seats must be at least 1", 400, "INVALID_SEAT_COUNT");
  }

  // ── Check for an existing booking by this user for this event ──────────
  const existingBooking = await prisma.booking.findUnique({
    where: { userId_eventId: { userId: data.userId, eventId: data.eventId } },
  });

  if (existingBooking) {
    if (existingBooking.status === "CANCELLED") {
      // Remove the stale cancelled record so we can create a fresh one
      await prisma.booking.delete({ where: { id: existingBooking.id } });
    } else {
      // Active booking (PENDING / APPROVED) — block duplicate
      throw new AppError(
        "You already have an active booking for this event",
        409,
        "BOOKING_ALREADY_EXISTS",
      );
    }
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
    include: {
      user: true,
      event: true,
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
    include: {
      user: true,
      event: true,
    },
  });
};

export const cancelBooking = async (id: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, role: true } },
      event: { select: { id: true, title: true, location: true, date: true, category: true, capacity: true, price: true } },
    },
  });
  if (!booking) {
    throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
  }

  // Delete the record so the user can re-book the same event in the future
  // (@@unique([userId, eventId]) would block a new booking if we just set CANCELLED)
  await prisma.booking.delete({ where: { id } });

  return booking; // return the booking data before deletion for the response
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
