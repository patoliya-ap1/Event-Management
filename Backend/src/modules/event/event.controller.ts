import { Request, Response } from "express";
import * as service from "./event.service";
import { success } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await service.createEvent(req.body);
  return res.status(201).json(success(event, "Event created successfully"));
});

export const getEvents = asyncHandler(async (req: Request, res: Response) => {
  const events = await service.getEvents(req.query);
  const finalEvents = events.map((event: any) => {
    const bookedSeats = (event.bookings || []).reduce(
      (total: number, booking: any) => total + (booking.seats ?? 1),
      0,
    );

    return {
      id: event.id,
      title: event.title,
      location: event.location,
      category: event.category,
      date: event.date,
      capacity: event.capacity,
      price: event.price,
      imageUrl: event.imageUrl ?? null,
      bookedSeats,
      availableSeats: Math.max(event.capacity - bookedSeats, 0),
    };
  });

  return res.status(200).json(success(finalEvents));
});

export const updateEvents = asyncHandler(async (req: Request, res: Response) => {
  const eventId = req.params.id;
  const dataForUpdate = req.body;
  const events = await service.updateEvents(eventId, dataForUpdate);
  return res.status(200).json(success(events, "Event updated successfully"));
});

export const getEventsCountNum = asyncHandler(async (req: Request, res: Response) => {
  const events = await service.getEventsCount(req.query);
  return res.status(200).json(success({ count: events }));
});

export const deleteEvents = asyncHandler(async (req: Request, res: Response) => {
  const events = await service.deleteEvents(req.params);
  return res.status(200).json(success(events, "Event deleted successfully"));
});
