import React, { useState } from "react";
import { Paper, Typography, TextField, Button, CircularProgress } from "@mui/material";
import { apiClient } from "../api/axiosInstance";
import { toast } from "react-toastify";

interface ContactForm {
  name: string;
  email: string;
  message: string;
}

const ContactSection = () => {
  const [form, setForm] = useState<ContactForm>({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      const { data } = await apiClient.post("/contact", form);
      toast.success(data.message || "Message sent successfully!");
      setForm({ name: "", email: "", message: "" });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-14 px-4 bg-gray-50">
      {/* Header */}
      <div className="max-w-6xl mx-auto text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-800">Contact & Location</h2>
        <p className="text-gray-500 mt-2">Get in touch or visit us anytime</p>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Map */}
        <div className="rounded-xl overflow-hidden shadow-md h-[350px]">
          <iframe
            title="map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d235850.8065909743!2d73.146505!3d22.307158!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395fc8a1a1a1a1a1%3A0x123456789abcdef!2sVadodara!5e0!3m2!1sen!2sin!4v0000000000"
            className="w-full h-full border-0"
            loading="lazy"
          ></iframe>
        </div>

        {/* Contact Form */}
        <Paper
          elevation={0}
          className="w-full max-w-2xl mx-auto rounded-3xl border border-gray-200 bg-white/70 backdrop-blur-xl shadow-xl p-6 md:p-8"
        >
          {/* TITLE */}
          <Typography
            variant="h5"
            sx={{ fontWeight: 700 }}
            className="text-gray-800 mb-1"
          >
            Send us a message
          </Typography>

          <Typography className="text-sm text-gray-500 mb-6">
            We usually respond within 24 hours
          </Typography>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* NAME */}
            <div>
              <TextField
                fullWidth
                size="small"
                label="Your Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="bg-white rounded-xl"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px",
                    backgroundColor: "#fff",
                    transition: "all 0.2s",
                    "&:hover": {
                      backgroundColor: "#f9fafb",
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      boxShadow: "0 0 0 3px rgba(99,102,241,0.15)",
                    },
                  },
                }}
              />
              <p className="text-xs text-red-500 mt-1 min-h-[16px]"></p>
            </div>

            {/* EMAIL */}
            <div>
              <TextField
                fullWidth
                size="small"
                label="Your Email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="bg-white rounded-xl"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px",
                    backgroundColor: "#fff",
                    "&:hover": {
                      backgroundColor: "#f9fafb",
                    },
                    "&.Mui-focused": {
                      boxShadow: "0 0 0 3px rgba(99,102,241,0.15)",
                    },
                  },
                }}
              />
              <p className="text-xs text-red-500 mt-1 min-h-[16px]"></p>
            </div>

            {/* MESSAGE */}
            <div>
              <TextField
                fullWidth
                multiline
                rows={5}
                size="small"
                label="Your Message"
                name="message"
                value={form.message}
                onChange={handleChange}
                className="bg-white rounded-xl"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px",
                    backgroundColor: "#fff",
                    "&:hover": {
                      backgroundColor: "#f9fafb",
                    },
                    "&.Mui-focused": {
                      boxShadow: "0 0 0 3px rgba(99,102,241,0.15)",
                    },
                  },
                }}
              />
              <p className="text-xs text-red-500 mt-1 min-h-[16px]"></p>
            </div>

            {/* BUTTON */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              className="!py-3 !rounded-xl !font-semibold"
              sx={{
                textTransform: "none",
                background: "linear-gradient(135deg, #6366f1, #3b82f6)",
                boxShadow: "0 10px 25px rgba(99,102,241,0.25)",
                "&:hover": {
                  boxShadow: "0 12px 30px rgba(99,102,241,0.35)",
                },
              }}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : "Send Message"}
            </Button>
          </form>
        </Paper>
      </div>
    </section>
  );
};

export default ContactSection;
