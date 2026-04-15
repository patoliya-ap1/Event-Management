import { motion } from "framer-motion";

const testimonials = [
  {
    name: "Rahul Sharma",
    role: "Event Organizer",
    avatar: "RS",
    avatarColor: "from-indigo-500 to-purple-600",
    message:
      "EventHub completely transformed how I manage my events. The booking system is seamless and my attendees absolutely love the experience!",
    rating: 5,
    event: "Annual Tech Summit 2025",
  },
  {
    name: "Priya Patel",
    role: "Music Artist",
    avatar: "PP",
    avatarColor: "from-rose-500 to-pink-600",
    message:
      "I've hosted 3 concerts through EventHub and each time the process is smoother. The reach I get is incredible — sold out every single time!",
    rating: 5,
    event: "Acoustic Night Live",
  },
  {
    name: "Aman Verma",
    role: "Startup Founder",
    avatar: "AV",
    avatarColor: "from-emerald-500 to-teal-600",
    message:
      "Perfect platform for our business meetups. Clean UI, real-time seat tracking, and super responsive support. Highly recommended!",
    rating: 5,
    event: "StartupFest Ahmedabad",
  },
  {
    name: "Sneha Kulkarni",
    role: "Wedding Planner",
    avatar: "SK",
    avatarColor: "from-amber-500 to-orange-600",
    message:
      "Managing guest lists for weddings used to be a nightmare. EventHub made it a breeze — digital invites, bookings, and reminders all in one!",
    rating: 4,
    event: "The Grand Wedding Expo",
  },
  {
    name: "Dev Malhotra",
    role: "Sports Coach",
    avatar: "DM",
    avatarColor: "from-cyan-500 to-blue-600",
    message:
      "Used it for our city marathon. Over 2000 registrations and zero hiccups. The data dashboard is a game changer for post-event analysis.",
    rating: 5,
    event: "City Run 10K Marathon",
  },
  {
    name: "Nisha Agarwal",
    role: "Food Blogger",
    avatar: "NA",
    avatarColor: "from-violet-500 to-purple-700",
    message:
      "Booked several food festivals through EventHub. The filters are great and I always find exactly what I'm looking for. Simply brilliant!",
    rating: 4,
    event: "Street Food Festival",
  },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.97 },
  show:  { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const StarRating = ({ count }: { count: number }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <svg
        key={i}
        className={`h-4 w-4 ${i <= count ? "text-amber-400" : "text-slate-200"}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const Testimonials = () => {
  return (
    <section className="py-20 px-4 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block rounded-full bg-amber-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-600 mb-4">
            ⭐ Testimonials
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Loved by{" "}
            <span className="bg-gradient-to-r from-amber-500 to-rose-500 bg-clip-text text-transparent">
              500,000+
            </span>{" "}
            People
          </h2>
          <p className="mt-3 text-slate-500 max-w-lg mx-auto">
            Real stories from real event-goers, organizers, and artists who trust EventHub
          </p>
        </motion.div>

        {/* Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              variants={cardVariants}
              className="group relative flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              {/* Quote Icon */}
              <div className="absolute top-4 right-5 text-4xl text-slate-100 font-serif select-none pointer-events-none">
                "
              </div>

              {/* Stars */}
              <StarRating count={t.rating} />

              {/* Message */}
              <p className="mt-3 text-slate-600 text-sm leading-relaxed flex-1">
                "{t.message}"
              </p>

              {/* Event tag */}
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs text-indigo-600 font-medium w-fit">
                🎟️ {t.event}
              </div>

              {/* Divider */}
              <div className="mt-4 border-t border-slate-100 pt-4 flex items-center gap-3">
                {/* Avatar */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${t.avatarColor} text-sm font-bold text-white shadow-sm`}
                >
                  {t.avatar}
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-14 text-center"
        >
          <p className="text-slate-500 text-sm">
            Join thousands of happy users.{" "}
            <a href="/register" className="font-semibold text-indigo-600 hover:underline">
              Create your free account →
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
