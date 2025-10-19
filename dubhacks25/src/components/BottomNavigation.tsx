"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";

type NavItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
};

export default function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  // Determine active tab based on current path
  const getActiveTab = () => {
    if (pathname === "/my-cards") return "cards";
    if (pathname?.startsWith("/collection/")) return "cards"; // Collection detail pages
    if (pathname === "/scan") return "scan";
    if (pathname === "/learn") return "learn";
    if (pathname === "/account") return "account";
    return "home";
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  const navItems: NavItem[] = [
    {
      id: "home",
      label: "Home",
      href: "/",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          {/* House outline with rounded corners and triangular roof */}
          <path
            d="M3 9.5L12 2.5L21 9.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.5Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Door opening */}
          <path
            d="M9 21V12H15V21"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: "cards",
      label: "My Cards",
      href: "/my-cards",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          {/* Rounded outer square */}
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke="currentColor"
            strokeWidth="2"
          />
          {/* Vertical dividers */}
          <line x1="9" y1="3" x2="9" y2="21" stroke="currentColor" strokeWidth="2" />
          <line x1="15" y1="3" x2="15" y2="21" stroke="currentColor" strokeWidth="2" />
          {/* Horizontal dividers */}
          <line x1="3" y1="9" x2="21" y2="9" stroke="currentColor" strokeWidth="2" />
          <line x1="3" y1="15" x2="21" y2="15" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
    },
    {
      id: "scan",
      label: "Scan",
      href: "/scan",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          {/* Camera body with rounded corners */}
          <rect
            x="2"
            y="6"
            width="20"
            height="15"
            rx="3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Top viewfinder bump */}
          <path
            d="M8 6V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Camera lens */}
          <circle
            cx="12"
            cy="13.5"
            r="3.5"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      ),
    },
    {
      id: "learn",
      label: "Learn",
      href: "/learn",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          {/* Open book with rounded corners */}
          <path
            d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 3H20V21H6.5C5.83696 21 5.20107 20.7366 4.73223 20.2678C4.26339 19.7989 4 19.163 4 18.5V5.5C4 4.83696 4.26339 4.20107 4.73223 3.73223C5.20107 3.26339 5.83696 3 6.5 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Book spine/center line */}
          <line
            x1="12"
            y1="3"
            x2="12"
            y2="21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      id: "account",
      label: "Account",
      href: "/account",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
          <path
            d="M5 20C5 17 8 15 12 15C16 15 19 17 19 20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
  ];

  const handleNavClick = (item: NavItem) => {
    setActiveTab(item.id);
    router.push(item.href);
  };

  return (
    <div className="w-full h-24 px-3.5 bg-white flex justify-between items-center fixed bottom-0 left-0 right-0 border-t border-gray-100 z-40">
      <div className="w-full max-w-md mx-auto px-3.5 flex justify-between items-center">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleNavClick(item)}
            className="w-16 h-16 flex flex-col justify-center items-center gap-[3.35px]"
          >
            <div
              className={`w-6 h-6 ${
                activeTab === item.id ? "text-sky-400" : "text-gray-400"
              }`}
            >
              {item.icon}
            </div>
            <div
              className={`text-[10.05px] font-normal font-[var(--font-nunito)] ${
                activeTab === item.id ? "text-sky-400" : "text-gray-500"
              }`}
            >
              {item.label}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
