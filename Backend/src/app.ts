import express from "express";
import cors from "cors";
import eventRoutes from "./modules/event/event.routes";
import bookingRoutes from "./modules/booking/booking.routes";
import userRoutes from "./modules/user/user.route";
import uploadRouter from "./utils/upload";
import contactRoutes from "./modules/contact/contact.routes";
import notificationRoutes from "./modules/notification/notification.routes";
import { errorHandler } from "./middleware/error.middleware";
import cookieParser from "cookie-parser";
import { AppError } from "./utils/AppError";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use("/api/events",  eventRoutes);
app.use("/api/bookings",bookingRoutes);
app.use("/api/users",  userRoutes);
app.use("/api/upload", uploadRouter);
app.use("/api/contact", contactRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((req, _res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404, "ROUTE_NOT_FOUND"));
});

app.use(errorHandler);

export default app;
