import { useEffect, useState } from "react";
import { apiClient } from "../api/axiosInstance";
import { Card, CardContent, Typography, CircularProgress } from "@mui/material";
import { BarChart, PieChart } from "@mui/x-charts";

export default function BookingDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/bookings");
      setBookings(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // 🔥 Transform Data

  const categoryMap: Record<string, number> = {};
  const locationMap: Record<string, number> = {};

  bookings.forEach((b) => {
    const category = b.event?.category || "Unknown";
    const location = b.event?.location || "Unknown";

    categoryMap[category] = (categoryMap[category] || 0) + 1;
    locationMap[location] = (locationMap[location] || 0) + 1;
  });

  const categoryLabels = Object.keys(categoryMap);
  const categoryValues = Object.values(categoryMap);

  const locationData = Object.keys(locationMap).map((key, index) => ({
    id: index,
    value: locationMap[key],
    label: key,
  }));

  return (
    <div className="bg-gray-100 p-4 md:p-8">
      <Typography variant="h5" className="mb-6 font-bold text-gray-800">
        Booking Analytics
      </Typography>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <CircularProgress />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 📊 Bar Chart */}
          <Card className="rounded-2xl shadow-lg">
            <CardContent>
              <Typography variant="h6" className="mb-4 font-semibold">
                Bookings by Category
              </Typography>

              <BarChart
                xAxis={[
                  {
                    scaleType: "band",
                    data: categoryLabels,
                  },
                ]}
                series={[
                  {
                    data: categoryValues as number[],
                  },
                ]}
                height={300}
              />
            </CardContent>
          </Card>

          {/* 🥧 Pie Chart */}
          <Card className="rounded-2xl shadow-lg">
            <CardContent>
              <Typography variant="h6" className="mb-4 font-semibold">
                Bookings by Location
              </Typography>

              <PieChart
                series={[
                  {
                    data: locationData,
                  },
                ]}
                height={300}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
