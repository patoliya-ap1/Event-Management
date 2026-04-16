import { useState, useEffect } from "react";
import DashboardDetailOne from "../Component/DashboardDetailOne";
import { toast } from "react-toastify";

const Dashboard = () => {
  const [analyticsRefresh, setAnalyticsRefresh] = useState(0);
  const refreshAnalytics = () => setAnalyticsRefresh((p) => p + 1);

  useEffect(() => {
    const adminName = sessionStorage.getItem("loginToast");
    if (adminName) {
      // Delay the toast slightly to ensure the layout's ToastContainer is fully mounted
      setTimeout(() => {
        toast.success(`Welcome back, ${adminName}! 🎉`);
      }, 100);
      sessionStorage.removeItem("loginToast");
    }
  }, []);

  return <DashboardDetailOne refreshTrigger={analyticsRefresh} onEventCreated={refreshAnalytics} />;
};

export default Dashboard;
