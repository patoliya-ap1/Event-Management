# 🎉 EventHub — Premium Event Management System

![EventHub Hero](https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80)

EventHub is a modern, production-ready Full-Stack Event Booking and Management Platform built to streamline event discovery, ticketing, and administration. Features include secure Stripe-like animated payments, real-time in-app notifications, and Nodemailer-powered email receipts.

---

## 🛠 Tech Stack

### Frontend (User Interface)
- **Framework:** React 18 + Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Material UI (MUI)
- **State Management:** Redux Toolkit
- **Routing:** React Router v6
- **Notifications:** React-Toastify + Custom Real-time Polling

### Backend (Server & Database)
- **Framework:** Node.js + Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL (Hosted on Neon)
- **ORM:** Prisma
- **Authentication:** JWT (HttpOnly Cookies) + bcryptjs
- **File Uploads:** Cloudinary (via Multer)
- **Email Service:** Nodemailer (Gmail integration)

---

## 🚀 Features

### 👤 User Workflows
- **Seamless Onboarding:** JWT-secured Registration & Login.
- **Event Discovery:** Dynamic filtering with category chips, skeleton loaders, and interactive grid UI.
- **Ticketing & Booking:** Multi-step booking checkout with an animated processing state.
- **Real-Time Notifications:** In-app dropdown bell alerts when bookings are approved, plus instantaneous email dispatch.
- **Dashboard Management:** View "Confirmed", "Pending", and "Cancelled" bookings. Ability to cancel pending reservations safely with automated Refund Notifications.
- **Contact Us:** Fully integrated contact form that relays user messages directly to the admin endpoint.

### 🛡️ Admin Workflows
- **Dedicated Dashboard:** Secure routes restricted via powerful Middleware. Role-based view of overall platform health.
- **Event Management:** Admins exclusively possess the permission to Create, Update, and Remove events. Integrated with Cloudinary for vivid event banners.
- **Booking Approvals:** Approve or Reject incoming user bookings. Triggers the notification pipeline to alert users.
- **Financial Analytics:** Calculate gross revenue and track attendee capacities dynamically.

---

## ⚙️ Project Setup & Installation

### 1. Prerequisites
Ensure you have the following installed on your machine:
- Node.js (v18 or higher)
- npm or yarn

### 2. Environment Variables

Create a `.env` file in the `Backend` directory containing the following:

```env
# Database Configuration (Neon / Postgres)
DATABASE_URL=postgresql://your_db_user:password@hostname/neondb?sslmode=require

# Security
JWT_SECRET=your_super_secret_key

# Cloudinary Integration (Image Uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Dispatcher (Nodemailer)
NODEMAILER_USER=your_gmail_address@gmail.com
NODEMAILER_PASS=your_app_password
```
*(**Note**: For Gmail, you must use a generated 16-character "App Password" rather than your literal login password).*

### 3. Install Dependencies

Open your terminal and install packages for both ends:

```bash
# In your terminal, split into two panes/tabs:

# Tab 1: Frontend
cd FrontEnd
npm install

# Tab 2: Backend
cd Backend
npm install
```

### 4. Database Initialization & Seeding

The platform utilizes Prisma to structure the database. We also provide a seeding script that securely generates events, bookings, and dummy users.

```bash
cd Backend

# 1. Sync the Database Schema
npx prisma db push

# 2. Plant the Initial Seed Data
npx prisma db seed
```

### 5. Running the Application

```bash
# Frontend (http://localhost:5173)
cd FrontEnd
npm run dev

# Backend (http://localhost:5000)
cd Backend
npm run dev
```

---

## 🔑 Default Login Credentials

If you seeded the database using the instructions above, the following dummy accounts have been safely injected for testing purposes:

#### Administrator Account:
- **Email:** `admin@eventhub.com`
- **Password:** `admin@123`
*(Has exclusive access to the `/dashboard` route)*

#### Standard User Account:
- **Email:** `rahul@example.com`
- **Password:** `user@123`
- **Email:** `priya@example.com`
- **Password:** `user@123`
*(Has exclusive access to the `/user-dashboard` route)*

---

## 🏗 System Architecture Flow

### 🎫 Booking Lifecycle
1. **User Action:** Explores events, clicks "Book Event", defines seat count, and submits simulated payment.
2. **Backend Engine:** Validates capacities. Uses transaction-safe logic to create a `Booking` table entry mapped to `PENDING`.
3. **Admin Review:** Admin logs in, reviews metrics, updates booking status to `APPROVED`.
4. **Trigger Fired:** 
   - Re-evaluates PostgreSQL capacity counters.
   - Saves a new `Notification` entity to the database flagged uniquely to that User.
   - Invokes Node Mailer in the background (`sendApprovalEmail(booking)`).
5. **Resolution:** User refreshing or returning to the site receives an unread badge ping `<span class="bg-rose-500">` inside their header.

### 📂 Folder Structure
```text
EventHub/
├── Backend/
│   ├── prisma/             # Schema & Seed Scripts
│   ├── src/
│   │   ├── config/         # Database Connections
│   │   ├── middleware/     # Role & JWT Validation (Auth)
│   │   ├── modules/        # Domain-Driven Design (Booking, Event, User, Notification)
│   │   ├── utils/          # Nodemailer Templates & Async Handlers
│   │   └── app.ts          # Express Router Aggregation
│   └── .env
└── FrontEnd/
    ├── src/
    │   ├── api/            # Axios API Interceptors
    │   ├── Component/      # Reusable UI Blocks (Navbar, Forms, Drawers)
    │   ├── page/           # Core Layouts (Home, Dashboard, EventDetail)
    │   ├── store/          # Redux Toolkit Slices (AuthSlice)
    │   └── main.tsx
    └── tailwind.config.js
```

---
**Maintained & Engineered thoughtfully.**
*(Please report any local execution bugs to the repository maintainer.)*
