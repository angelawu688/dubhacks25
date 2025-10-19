"use client";

interface TabSelectorProps {
  selectedTab: "collections" | "wishlists";
  onTabChange: (tab: "collections" | "wishlists") => void;
}

export default function TabSelector({ selectedTab, onTabChange }: TabSelectorProps) {
  return (
    <div className="w-full p-1 bg-slate-50 rounded-2xl flex justify-center items-center">
      <button
        onClick={() => onTabChange("collections")}
        className={`flex-1 px-3 py-2 rounded-xl flex justify-center items-center gap-2.5 transition-colors ${
          selectedTab === "collections" ? "bg-white" : ""
        }`}
      >
        <div
          className={`text-center text-base font-bold font-[var(--font-nunito)] ${
            selectedTab === "collections" ? "text-neutral-800" : "text-zinc-500"
          }`}
        >
          My collections
        </div>
      </button>

      <div className="w-0 h-2.5 border-l border-stone-300" />

      <button
        onClick={() => onTabChange("wishlists")}
        className={`flex-1 px-3 py-2 rounded-xl flex justify-center items-center gap-2.5 transition-colors ${
          selectedTab === "wishlists" ? "bg-white" : ""
        }`}
      >
        <div
          className={`text-center text-base font-bold font-[var(--font-nunito)] ${
            selectedTab === "wishlists" ? "text-neutral-800" : "text-zinc-500"
          }`}
        >
          My wishlists
        </div>
      </button>
    </div>
  );
}
