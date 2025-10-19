interface RecentActivityProps {
  isModalOpen?: boolean;
}

export default function RecentActivity({ isModalOpen = false }: RecentActivityProps) {
  const activities = [
    {
      title: "Weekly Allowance",
      date: "3 days ago",
      amount: "+$25.00",
      isPositive: true,
    },
    {
      title: "Purchased: Bulbasaur Card",
      date: "5 days ago",
      amount: "-$8.50",
      isPositive: false,
    },
  ];

  return (
    <div className={`w-full flex flex-col gap-5 transition-opacity ${isModalOpen ? 'opacity-20' : ''}`}>
      <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)]">
        Recent Activity
      </div>

      <div className="bg-white rounded-xl outline outline-[0.83px] outline-offset-[-0.83px] outline-gray-200 overflow-hidden">
        {activities.map((activity, index) => (
          <div
            key={index}
            className={`px-3.5 h-14 flex justify-between items-center ${
              index < activities.length - 1 ? "border-b-[0.83px] border-gray-100" : ""
            }`}
          >
            <div className="flex flex-col gap-[1.66px]">
              <div className="text-gray-900 text-xs font-bold font-[var(--font-nunito)]">
                {activity.title}
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                {activity.date}
              </div>
            </div>
            <div
              className={`text-xs font-bold font-[var(--font-nunito)] ${
                activity.isPositive ? "text-green-600" : "text-gray-900"
              }`}
            >
              {activity.amount}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
