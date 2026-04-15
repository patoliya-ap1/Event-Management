import { useState } from "react";
import DashboardDetailOne from "../Component/DashboardDetailOne";

const Dashboard = () => {
  const [analyticsRefresh, setAnalyticsRefresh] = useState(0);
  const refreshAnalytics = () => setAnalyticsRefresh((p) => p + 1);

  return <DashboardDetailOne refreshTrigger={analyticsRefresh} onEventCreated={refreshAnalytics} />;
};

export default Dashboard;
