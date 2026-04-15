import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./page/Home.tsx";
import ProtectedRoute from "./Component/ProtectedRoute.tsx";
import Profile from "./page/Profile.tsx";
import Login from "./page/Login.tsx";
import Register from "./page/Register.tsx";
import Events from "./page/Events.tsx";
import EventDetail from "./page/EventDetail.tsx";
import { Provider } from "react-redux";
import { store } from "./store";
import { initApiClient } from "./api/axiosInstance";
import { fetchCurrentUser, logout } from "./store/authSlice";
import Dashboard from "./page/Dashboard.tsx";
import BookingAdmin from "./Component/BookingAdmin.tsx";
import EventAdmin from "./Component/EventAdmin.tsx";
import Booking from "./page/Booking.tsx";
import UserDashboard from "./page/UserDashboard.tsx";
import AdminLayout from "./Component/admin/AdminLayout.tsx";
import AdminProfile from "./Component/admin/AdminProfile.tsx";
import CreateEvent from "./Component/admin/CreateEvent.tsx";
import ConfirmBooking from "./page/ConfirmBooking.tsx";
import Payment from "./page/Payment.tsx";
import BookingSuccess from "./page/BookingSuccess.tsx";

const route = createBrowserRouter([
  // ─── Public / User routes (use the App shell with Header) ───────────────
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },

      {
        path: "login",
        element: (
          <ProtectedRoute guestOnly>
            <Login />
          </ProtectedRoute>
        ),
      },

      {
        path: "register",
        element: (
          <ProtectedRoute guestOnly>
            <Register />
          </ProtectedRoute>
        ),
      },

      {
        path: "events",
        element: <Events />,
      },

      {
        path: "events/:id",
        element: <EventDetail />,
      },

      {
        path: "confirm-booking/:eventId",
        element: <ConfirmBooking />,
      },

      {
        path: "payment/:eventId",
        element: <Payment />,
      },

      {
        path: "booking-success",
        element: <BookingSuccess />,
      },

      {
        path: "booking",
        element: (
          <ProtectedRoute allowedRoles={["USER"]}>
            <Booking />
          </ProtectedRoute>
        ),
      },

      {
        path: "profile",
        element: (
          <ProtectedRoute allowedRoles={["USER"]}>
            <Profile />
          </ProtectedRoute>
        ),
      },

      {
        path: "user-dashboard",
        element: (
          <ProtectedRoute allowedRoles={["USER"]}>
            <UserDashboard />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // ─── Admin routes (use AdminLayout with sidebar — no App header) ─────────
  {
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "dashboard",    element: <Dashboard /> },
      { path: "admin-event",  element: <EventAdmin /> },
      { path: "create-event", element: <CreateEvent /> },
      { path: "admin-booking",element: <BookingAdmin /> },
      { path: "admin-profile",element: <AdminProfile /> },
    ],
  },
]);

initApiClient(() => {
  store.dispatch(logout());
});
store.dispatch(fetchCurrentUser());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={route} />
    </Provider>
  </StrictMode>,
);
