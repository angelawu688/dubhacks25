"use client";

import { useState } from "react";

type FilterOption = {
  id: string;
  label: string;
  hasDropdown?: boolean;
};

export default function FilterChips() {
  const [selectedFilter, setSelectedFilter] = useState<string>("pokemon");

  const filters: FilterOption[] = [
    { id: "all", label: "All", hasDropdown: true },
    { id: "pokemon", label: "Pokémon", hasDropdown: false },
    { id: "sports", label: "Sports", hasDropdown: true },
  ];

  return (
    <div className="w-full h-8 flex justify-start items-start gap-1.5 overflow-x-auto">
      {filters.map((filter) => (
        <button
          key={filter.id}
          onClick={() => setSelectedFilter(filter.id)}
          className={`h-6 px-3 rounded-full flex justify-start items-center gap-1 whitespace-nowrap transition-colors ${
            selectedFilter === filter.id
              ? "bg-sky-500 text-white"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          <div className="text-xs font-bold font-[var(--font-nunito)]">
            {filter.label}
          </div>
          {filter.hasDropdown && (
            <div className="w-3 h-3 relative overflow-hidden">
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                className="absolute left-0 top-0"
              >
                <path
                  d="M2.87 4.31L6 7.44L9.13 4.31"
                  stroke="currentColor"
                  strokeWidth="0.96"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
