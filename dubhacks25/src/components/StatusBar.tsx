"use client";

import { useEffect, useState } from "react";

export default function StatusBar() {
  const [currentTime, setCurrentTime] = useState("9:41");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      setCurrentTime(`${hours}:${minutes.toString().padStart(2, "0")}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-11 bg-white backdrop-blur-[20px] fixed top-0 left-0 right-0 z-50">
      <div className="flex justify-between items-center h-full px-5 max-w-md mx-auto">
        <div className="text-neutral-800 text-base font-semibold font-['SF_Pro_Text']">
          {currentTime}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="text-neutral-800 text-sm">􀙇</div>
          <div className="text-neutral-800 text-base">􀛨</div>
        </div>
      </div>
    </div>
  );
}
