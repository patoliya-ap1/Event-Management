import { useEffect, useState } from "react";
import { apiClient } from "../api/axiosInstance";
import {
  Paper,
  Typography,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useAppSelector } from "../hooks";
import { toast } from "react-toastify";
import LoadingSpinner from "./LoadingSpinner";

const BookingList = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  // ✅ Fetch bookings
  const fetchBookings = async () => {
    if (!user?.id) return;

    try {
      const res = await apiClient.get("/bookings/me");

      setBookings(res.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) fetchBookings();
  }, [user]);

  // ✅ Open confirm dialog
  const handleOpen = (booking: any) => {
    setSelectedBooking(booking);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedBooking(null);
  };

  // ✅ Cancel booking API (you can change endpoint)
  const handleCancel = async () => {
    try {
      if (!selectedBooking?.id) return;
      await apiClient.patch(`/bookings/${selectedBooking.id}/cancel`);

      toast.success("Booking cancelled");

      // refresh list
      fetchBookings();
    } catch (error) {
      toast.error("Cancel failed");
    } finally {
      handleClose();
    }
  };

  if (loading) return <LoadingSpinner text="Loading bookings..." />;

  return (
    <div className="mt-10 w-full max-w-4xl mx-auto px-4">
      {/* TITLE */}
      <Typography variant="h6" sx={{ fontWeight: 700 }} className="mb-4">
        Your Bookings
      </Typography>

      {/* EMPTY STATE */}
      {bookings.length === 0 && (
        <Typography className="text-gray-500 text-center">
          No bookings found
        </Typography>
      )}

      {/* LIST */}
      <div className="space-y-4">
        {bookings.map((booking) => (
          <Paper
            key={booking.id}
            elevation={0}
            className="p-5 rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-md shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            {/* LEFT */}
            <div className="space-y-1">
              <Typography sx={{ fontWeight: 600 }}>{booking.event.title}</Typography>

              <Typography className="text-sm text-gray-500">
                📍 {booking.event.location}
              </Typography>

              <Typography className="text-sm text-gray-500">
                📅 {new Date(booking.event.date).toLocaleDateString()}
              </Typography>

              <Typography className="text-xs text-gray-400">
                Category: {booking.event.category}
              </Typography>
              <Typography className="text-xs text-gray-400">
                Seats Booked: {booking.seats ?? 1}
              </Typography>
            </div>

            {/* RIGHT */}
            <div className="flex flex-col md:items-end gap-2">
              {/* STATUS */}
              <Chip
                label={booking.status}
                color={
                  booking.status === "APPROVED"
                    ? "success"
                    : booking.status === "PENDING"
                      ? "warning"
                      : "default"
                }
              />

              {/* CANCEL BUTTON */}
              {booking.status !== "CANCELLED" && (
                <Button
                  size="small"
                  color="error"
                  variant="outlined"
                  onClick={() => handleOpen(booking)}
                >
                  Cancel
                </Button>
              )}
            </div>
          </Paper>
        ))}
      </div>

      {/* CONFIRM DIALOG */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Cancel Booking?</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to cancel this booking?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>No</Button>
          <Button color="error" onClick={handleCancel}>
            Yes, Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default BookingList;
