/**
 * EventHub — Seed Script
 * Creates: 1 admin + 6 users + 12 events + 20+ bookings
 * Run: node -e "require('ts-node').register(); require('./prisma/seed.ts')"
 *   or via the npm seed script
 *
 * Safe to re-run: upserts on unique fields (email, userId+eventId)
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ── Helpers ──────────────────────────────────────────────
const hash = (pwd: string) => bcrypt.hash(pwd, 10);
const future = (daysFromNow: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, 0, 0, 0);
  return d;
};
const past = (daysAgo: number, hour = 18) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d;
};

async function main() {
  console.log("🌱 Starting seed...\n");

  // ── 1. USERS ─────────────────────────────────────────────
  console.log("👥 Seeding users...");

  const adminPwd = await hash("admin@123");
  const userPwd  = await hash("user@123");

  const admin = await prisma.user.upsert({
    where: { email: "admin@eventhub.com" },
    update: {},
    create: {
      name:        "Aryan Mehta",
      email:       "admin@eventhub.com",
      password:    adminPwd,
      role:        "ADMIN",
      phone:       "+91 98765 00001",
      bio:         "Platform administrator & event strategist. 5+ years in event management.",
      avatarColor: "indigo",
    },
  });

  const usersData = [
    { name: "Rahul Sharma",   email: "rahul@example.com",   phone: "+91 98765 11111", bio: "Tech enthusiast & startup founder.",    avatarColor: "emerald" },
    { name: "Priya Patel",    email: "priya@example.com",   phone: "+91 98765 22222", bio: "Music artist & event curator.",          avatarColor: "rose" },
    { name: "Ankit Joshi",    email: "ankit@example.com",   phone: "+91 98765 33333", bio: "Sports coach & fitness blogger.",        avatarColor: "amber" },
    { name: "Sneha Gupta",    email: "sneha@example.com",   phone: "+91 98765 44444", bio: "Food blogger & culinary explorer.",      avatarColor: "purple" },
    { name: "Vikram Singh",   email: "vikram@example.com",  phone: "+91 98765 55555", bio: "Business consultant & mentor.",          avatarColor: "cyan" },
    { name: "Meera Nair",     email: "meera@example.com",   phone: "+91 98765 66666", bio: "UX designer & workshop facilitator.",    avatarColor: "indigo" },
  ];

  const users = await Promise.all(
    usersData.map((u) =>
      prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: { ...u, password: userPwd, role: "USER" },
      }),
    ),
  );

  console.log(`   ✅ 1 admin + ${users.length} users created`);

  // ── 2. EVENTS ────────────────────────────────────────────
  console.log("\n📅 Seeding events...");

  const eventsData = [
    // --- Upcoming events ---
    { title: "AI & Machine Learning Summit 2026",   location: "Bangalore",   category: "Tech",        date: future(15, 10), capacity: 120 },
    { title: "India Music Festival — Volume 3",     location: "Mumbai",      category: "Music",       date: future(20, 18), capacity: 200 },
    { title: "National Startup Pitch Day",          location: "Delhi",       category: "Business",    date: future(25, 14), capacity: 80  },
    { title: "React & Next.js Masterclass",         location: "Online",      category: "Tech",        date: future(10, 12), capacity: 150 },
    { title: "Coastal Yoga Retreat 2026",           location: "Goa",         category: "Sports",      date: future(30, 7),  capacity: 40  },
    { title: "Street Food & Culture Carnival",     location: "Ahmedabad",   category: "Food & Drink", date: future(12, 11), capacity: 300 },
    { title: "Contemporary Art Exhibition",         location: "Chennai",     category: "Art",          date: future(18, 10), capacity: 60  },
    { title: "Business Leadership Conclave",        location: "Hyderabad",   category: "Business",    date: future(22, 9),  capacity: 100 },
    { title: "Indie Music Night — Vadodara",        location: "Vadodara",    category: "Music",       date: future(8, 19),  capacity: 90  },
    { title: "Full-Stack Developer Bootcamp",       location: "Pune",        category: "Tech",        date: future(35, 9),  capacity: 50  },
    // --- Past events ---
    { title: "World Theatre Day Performance",       location: "Kolkata",     category: "Theater",     date: past(10, 17),   capacity: 75  },
    { title: "Women in Tech Conference 2025",       location: "Bangalore",   category: "Tech",        date: past(30, 10),   capacity: 200 },
  ];

  // Upsert by title (idempotent)
  const events: any[] = [];
  for (const ev of eventsData) {
    const existing = await prisma.event.findFirst({ where: { title: ev.title } });
    if (existing) {
      events.push(existing);
    } else {
      const created = await prisma.event.create({ data: ev });
      events.push(created);
    }
  }

  console.log(`   ✅ ${events.length} events created`);

  // ── 3. BOOKINGS ──────────────────────────────────────────
  console.log("\n🎟️  Seeding bookings...");

  // Map: [userIndex, eventIndex, status, seats]
  const bookingMatrix: [number, number, string, number][] = [
    [0, 0, "APPROVED",  2],   // Rahul → AI Summit
    [0, 3, "APPROVED",  1],   // Rahul → React Masterclass
    [0, 9, "PENDING",   1],   // Rahul → FS Bootcamp
    [1, 1, "APPROVED",  3],   // Priya → Music Festival
    [1, 8, "APPROVED",  2],   // Priya → Indie Music Night
    [1, 6, "PENDING",   1],   // Priya → Art Exhibition
    [2, 4, "APPROVED",  1],   // Ankit → Yoga Retreat
    [2, 10,"APPROVED",  2],   // Ankit → Theatre (past)
    [2, 0, "PENDING",   1],   // Ankit → AI Summit
    [3, 5, "APPROVED",  4],   // Sneha → Food Carnival
    [3, 6, "APPROVED",  1],   // Sneha → Art Exhibition
    [3, 1, "CANCELLED", 2],   // Sneha → Music Festival
    [4, 2, "APPROVED",  1],   // Vikram → Startup Pitch
    [4, 7, "APPROVED",  2],   // Vikram → Leadership
    [4, 11,"APPROVED",  1],   // Vikram → Women in Tech (past)
    [5, 3, "APPROVED",  1],   // Meera → React Masterclass
    [5, 0, "APPROVED",  1],   // Meera → AI Summit
    [5, 9, "REJECTED",  1],   // Meera → FS Bootcamp
    [5, 7, "PENDING",   2],   // Meera → Leadership
    [4, 5, "APPROVED",  1],   // Vikram → Food Carnival
  ];

  let bookingsCreated = 0;
  let bookingsSkipped = 0;

  for (const [ui, ei, status, seats] of bookingMatrix) {
    const userId  = users[ui].id;
    const eventId = events[ei].id;
    const existing = await prisma.booking.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });
    if (existing) {
      bookingsSkipped++;
      continue;
    }
    await prisma.booking.create({ data: { userId, eventId, status: status as any, seats } });
    bookingsCreated++;
  }

  console.log(`   ✅ ${bookingsCreated} bookings created (${bookingsSkipped} skipped — already exist)`);

  // ── Summary ──────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 Seed complete!");
  console.log("\n📋 Login credentials:");
  console.log("   Admin → admin@eventhub.com  / admin@123");
  console.log("   User  → rahul@example.com   / user@123");
  console.log("   User  → priya@example.com   / user@123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch((e) => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
