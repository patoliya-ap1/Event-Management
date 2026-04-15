import { useNavigate } from "react-router-dom";

export default function DashboardNavigation() {
  const navigate = useNavigate();

  const cards = [
    {
      title: "Bookings",
      description: "Manage all bookings",
      path: "/admin-booking",
      icon: "🎟️",
      color: "from-green-500 to-emerald-600",
    },
    {
      title: "Events",
      description: "Manage all events",
      path: "/admin-event",
      icon: "📅",
      color: "from-blue-500 to-indigo-600",
    },
  ];

  return (
    <div className="px-4 md:px-8 mt-8">
      <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6">
        Quick Actions
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {cards.map((card, index) => (
          <div
            key={index}
            onClick={() => navigate(card.path)}
            className={`cursor-pointer rounded-2xl p-6 text-white shadow-lg bg-gradient-to-r ${card.color}
              hover:scale-[1.03] hover:shadow-xl transition duration-300`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{card.title}</h3>
              <span className="text-2xl">{card.icon}</span>
            </div>

            <p className="text-sm mt-2 opacity-90">{card.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
