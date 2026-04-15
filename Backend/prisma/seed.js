"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function seedEvent() {
    await prisma.event.createMany({
        data: [
            {
                title: "AI Bootcamp 2026",
                location: "Vadodara",
                category: "Tech",
                date: new Date("2026-05-10T10:00:00Z"),
                capacity: 50,
            },
            {
                title: "Music Fest Night",
                location: "Ahmedabad",
                category: "Music",
                date: new Date("2026-06-01T18:00:00Z"),
                capacity: 100,
            },
            {
                title: "Startup Meetup",
                location: "Surat",
                category: "Business",
                date: new Date("2026-05-20T14:00:00Z"),
                capacity: 30,
            },
            {
                title: "React Workshop",
                location: "Online",
                category: "Tech",
                date: new Date("2026-05-15T12:00:00Z"),
                capacity: 80,
            },
            {
                title: "Yoga Wellness Camp",
                location: "Goa",
                category: "Health",
                date: new Date("2026-06-10T07:00:00Z"),
                capacity: 40,
            },
        ],
    });
    console.log("✅ Seed data inserted");
}
seedEvent()
    .catch((e) => console.error(e))
    .finally(() => prisma.$disconnect());
