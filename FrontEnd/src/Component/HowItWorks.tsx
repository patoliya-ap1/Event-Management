import { motion } from "framer-motion";

const steps = [
  {
    number: "01",
    icon: "🔍",
    title: "Browse Events",
    description:
      "Explore thousands of curated events across music, tech, sports, art, and more — filtered by date, location, and category.",
    color: "indigo",
    gradient: "from-indigo-500 to-blue-600",
    glow: "shadow-indigo-200",
  },
  {
    number: "02",
    icon: "🎟️",
    title: "Book Your Spot",
    description:
      "Choose your seats, select ticket quantity, and confirm your booking in seconds. Safe, fast, and hassle-free checkout.",
    color: "purple",
    gradient: "from-purple-500 to-pink-600",
    glow: "shadow-purple-200",
  },
  {
    number: "03",
    icon: "🎉",
    title: "Attend & Enjoy",
    description:
      "Receive your digital ticket instantly. Show up, scan in, and enjoy an unforgettable experience with fellow enthusiasts.",
    color: "emerald",
    gradient: "from-emerald-500 to-teal-600",
    glow: "shadow-emerald-200",
  },
];

const HowItWorks = () => {
  return (
    <section className="relative overflow-hidden py-24 px-4">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.2),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(168,85,247,0.15),transparent_50%)]" />

      {/* Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-300 mb-4">
            Simple Process
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white">
            How{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              EventHub
            </span>{" "}
            Works
          </h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto text-base">
            From discovery to attendance — we make it effortless in just three simple steps.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Connector line (desktop only) */}
          <div className="hidden md:block absolute top-16 left-[calc(33.33%+2rem)] right-[calc(33.33%+2rem)] h-px bg-gradient-to-r from-indigo-500/50 via-purple-500/50 to-emerald-500/50" />

          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: i * 0.2 }}
              className="relative flex flex-col items-center text-center group"
            >
              {/* Number */}
              <div className="absolute -top-4 right-4 text-6xl font-black text-white/5 select-none pointer-events-none">
                {step.number}
              </div>

              {/* Icon Circle */}
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${step.gradient} text-3xl shadow-xl ${step.glow} mb-6 transition-all duration-300`}
              >
                {step.icon}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${step.gradient} opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-60 -z-10`} />
              </motion.div>

              {/* Step number badge */}
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/60">
                Step {step.number}
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>

              {/* Desc */}
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-16 text-center"
        >
          <a
            href="/events"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5"
          >
            Start Exploring Now
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
