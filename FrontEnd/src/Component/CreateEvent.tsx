import { useState } from "react";
import { apiClient } from "../api/axiosInstance";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Fab,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function CreateEvent({ onSuccess }: { onSuccess?: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    location: "",
    category: "",
    date: "",
    capacity: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  // 🔥 Validation
  const validate = () => {
    const capacity = Number(form.capacity);
    if (!form.title.trim()) return "Title is required";
    if (!form.location.trim()) return "Location is required";
    if (!form.category.trim()) return "Category is required";
    if (!form.date) return "Date is required";
    if (!form.capacity || capacity <= 0)
      return "Capacity must be greater than 0";
    return null;
  };

  // 🔥 Submit
  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    try {
      setLoading(true);

      await apiClient.post("/events", {
        title: form.title,
        location: form.location,
        category: form.category,
        date: new Date(form.date).toISOString(),
        capacity: Number(form.capacity),
      });

      toast.success("🎉 Event created successfully!");
      onSuccess?.();

      // reset form
      setForm({
        title: "",
        location: "",
        category: "",
        date: "",
        capacity: "",
      });

      setOpen(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />

      {/* ➕ Floating Button */}
      <Fab
        color="primary"
        onClick={() => setOpen(true)}
        className="!fixed bottom-6 right-6 shadow-lg hover:scale-110 transition"
      >
        <AddIcon />
      </Fab>

      {/* 🔥 Dialog Form */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create Event</DialogTitle>

        <DialogContent className="flex flex-col gap-4 mt-2">
          <TextField
            label="Title"
            value={form.title}
            onChange={(e) => handleChange("title", e.target.value)}
            fullWidth
          />

          <TextField
            label="Location"
            value={form.location}
            onChange={(e) => handleChange("location", e.target.value)}
            fullWidth
          />

          <TextField
            label="Category"
            value={form.category}
            onChange={(e) => handleChange("category", e.target.value)}
            fullWidth
          />

          <TextField
            label="Date"
            type="datetime-local"
            value={form.date}
            onChange={(e) => handleChange("date", e.target.value)}
            fullWidth
          />

          <TextField
            label="Capacity"
            type="number"
            value={form.capacity}
            onChange={(e) => handleChange("capacity", e.target.value)}
            fullWidth
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>

          <Button variant="contained" onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating..." : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
