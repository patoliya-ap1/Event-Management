import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";

const categories = [
  {
    icon: "🎵",
    label: "Music",
    count: "320+ Events",
    gradient: "from-purple-500 to-indigo-600",
    bg: "bg-purple-50",
    border: "border-purple-100",
    hover: "hover:border-purple-300 hover:bg-purple-50",
  },
  {
    icon: "💻",
    label: "Tech",
    count: "180+ Events",
    gradient: "from-cyan-500 to-blue-600",
    bg: "bg-cyan-50",
    border: "border-cyan-100",
    hover: "hover:border-cyan-300 hover:bg-cyan-50",
  },
  {
    icon: "⚽",
    label: "Sports",
    count: "240+ Events",
    gradient: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
    hover: "hover:border-emerald-300 hover:bg-emerald-50",
  },
  {
    icon: "🎨",
    label: "Arts",
    count: "140+ Events",
    gradient: "from-rose-500 to-pink-600",
    bg: "bg-rose-50",
    border: "border-rose-100",
    hover: "hover:border-rose-300 hover:bg-rose-50",
  },
  {
    icon: "🍽️",
    label: "Food & Drink",
    count: "90+ Events",
    gradient: "from-amber-500 to-orange-600",
    bg: "bg-amber-50",
    border: "border-amber-100",
    hover: "hover:border-amber-300 hover:bg-amber-50",
  },
  {
    icon: "💼",
    label: "Business",
    count: "210+ Events",
    gradient: "from-slate-500 to-gray-700",
    bg: "bg-slate-50",
    border: "border-slate-200",
    hover: "hover:border-slate-400 hover:bg-slate-100",
  },
  {
    icon: "🎓",
    label: "Education",
    count: "160+ Events",
    gradient: "from-violet-500 to-purple-700",
    bg: "bg-violet-50",
    border: "border-violet-100",
    hover: "hover:border-violet-300 hover:bg-violet-50",
  },
  {
    icon: "🎭",
    label: "Theater",
    count: "75+ Events",
    gradient: "from-fuchsia-500 to-pink-700",
    bg: "bg-fuchsia-50",
    border: "border-fuchsia-100",
    hover: "hover:border-fuchsia-300 hover:bg-fuchsia-50",
  },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const CategoriesSection = () => {
  return (
    <section className="py-20 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-600 mb-4">
            Browse by Category
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Find Events You{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Love
            </span>
          </h2>
          <p className="mt-3 text-slate-500 max-w-lg mx-auto">
            From stadium concerts to intimate workshops — discover events across every category
          </p>
        </motion.div>

        {/* Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {categories.map((cat) => (
            <motion.div key={cat.label} variants={cardVariants}>
              <NavLink
                to={`/events?category=${encodeURIComponent(
                  // Map display label → DB category value used in EventLists
                  cat.label === "Arts" ? "Art" : cat.label
                )}`}
                className={`group flex flex-col items-center justify-center gap-3 rounded-2xl border-2 ${cat.border} ${cat.hover} bg-white p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer`}
              >
                {/* Icon Circle */}
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.gradient} text-2xl shadow-md shadow-black/10 transition-transform duration-300 group-hover:scale-110`}
                >
                  {cat.icon}
                </div>

                <div>
                  <p className="font-semibold text-slate-800 text-sm">{cat.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{cat.count}</p>
                </div>
              </NavLink>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default CategoriesSection;
