import { useEffect, useState } from "react";
import { apiClient } from "../api/axiosInstance";
import { Paper, Typography, Avatar, Chip, Divider } from "@mui/material";
import { useAppSelector } from "../hooks";
import LoadingSpinner from "./LoadingSpinner";

const ProfileDetails = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch user data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!user?.id) return;
        const res = await apiClient.get(`/users/${user.id}`);
        setProfile(res.data?.data || null);
      } catch (error) {
        console.log("Profile fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) fetchProfile();
  }, [user]);

  if (loading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-50 to-blue-100 p-4">
        <Paper
          elevation={0}
          className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white/80 backdrop-blur-xl shadow-xl p-6 md:p-8 text-center"
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Profile information is not available
          </Typography>
          <Typography className="text-gray-500 text-sm mt-2">
            Please login again and try.
          </Typography>
        </Paper>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-50 to-blue-100 p-4">
      <Paper
        elevation={0}
        className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white/80 backdrop-blur-xl shadow-xl p-6 md:p-8"
      >
        {/* HEADER */}
        <div className="flex flex-col items-center text-center">
          <Avatar
            sx={{ width: 80, height: 80 }}
            className="!bg-indigo-500 !text-white !text-2xl"
          >
            {profile?.name?.charAt(0).toUpperCase()}
          </Avatar>

          <Typography variant="h5" sx={{ fontWeight: 700 }} className="mt-4">
            {profile?.name}
          </Typography>

          <Typography className="text-gray-500 text-sm">
            {profile?.email}
          </Typography>

          <div className="mt-3">
            <Chip
              label={profile?.role}
              color={profile?.role === "ADMIN" ? "primary" : "default"}
            />
          </div>
        </div>

        <Divider className="!my-6" />

        {/* DETAILS */}
        <div className="space-y-4">
          {/* USER ID */}
          <div className="flex justify-between items-center">
            <Typography className="text-gray-500 text-sm">User ID</Typography>
            <Typography className="text-sm font-medium text-gray-800">
              {profile?.id}
            </Typography>
          </div>

          {/* NAME */}
          <div className="flex justify-between items-center">
            <Typography className="text-gray-500 text-sm">Name</Typography>
            <Typography className="text-sm font-medium text-gray-800">
              {profile?.name}
            </Typography>
          </div>

          {/* EMAIL */}
          <div className="flex justify-between items-center">
            <Typography className="text-gray-500 text-sm">Email</Typography>
            <Typography className="text-sm font-medium text-gray-800">
              {profile?.email}
            </Typography>
          </div>

          {/* ROLE */}
          <div className="flex justify-between items-center">
            <Typography className="text-gray-500 text-sm">Role</Typography>
            <Typography className="text-sm font-medium text-gray-800">
              {profile?.role}
            </Typography>
          </div>
        </div>
      </Paper>
    </div>
  );
};

export default ProfileDetails;
