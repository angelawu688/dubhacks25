"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";
import Header from "@/components/Header";
import GreetingCard from "@/components/GreetingCard";
import WalletCard from "@/components/WalletCard";
import CollectionValueCard from "@/components/CollectionValueCard";
import RecentActivity from "@/components/RecentActivity";

export default function AddBudgetPage() {
  const router = useRouter();
  const [pin, setPin] = useState(["", "", "", ""]);

  const handlePinChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newPin = [...pin];
      newPin[index] = value;
      setPin(newPin);

      // Auto-focus next input
      if (value && index < 3) {
        const nextInput = document.getElementById(`pin-${index + 1}`);
        nextInput?.focus();
      } else if (value && index === 3) {
        // All pins filled, check if correct
        const fullPin = [...newPin.slice(0, 3), value].join('');
        if (fullPin === '1259') {
          router.push('/parent-dashboard');
        }
      }
    }
  };

  return (
    <>
      {/* Background page (Home) */}
      <div className="min-h-screen w-full relative bg-white overflow-hidden">
        <StatusBar />
        <Header />

        <main className="pt-[113px] px-5 pb-24 flex flex-col gap-5">
          <GreetingCard />
          <WalletCard />
          <CollectionValueCard />
          <RecentActivity />
        </main>

        <BottomNavigation />
      </div>

      {/* Overlay */}
      <div className="fixed inset-0 bg-gray-400 opacity-20 z-40" onClick={() => router.back()} />

      {/* Bottom Sheet - Parental Controls */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-96 bg-white rounded-t-3xl overflow-hidden z-50">
        {/* Handle Bar */}
        <div className="w-10 h-1 mx-auto mt-2.5 bg-gray-200 rounded-[10px]" />

        {/* Header */}
        <div className="w-full px-5 py-4 flex justify-center items-center">
          <div className="text-black text-base font-bold font-[var(--font-nunito)]">
            Parental Controls
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gray-200" />

        {/* Form */}
        <div className="px-11 py-7 flex flex-col items-center gap-2">
          {/* PIN Code Label */}
          <div className="self-stretch flex flex-col items-start gap-2.5">
            <div className="text-black text-base font-bold font-[var(--font-nunito)]">
              PIN Code <span className="text-red-600">*</span>
            </div>
          </div>

          {/* Lock Icon */}
          <div className="w-8 h-10 flex justify-center items-center my-4">
            <div className="w-8 h-8 relative overflow-hidden">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="5.33" y="14.67" width="21.33" height="12" rx="2" stroke="#9CA3AF" strokeWidth="2.67"/>
                <path d="M9.33 14.67V10.67C9.33 7.35 12.01 4.67 15.33 4.67C18.65 4.67 21.33 7.35 21.33 10.67V14.67" stroke="#9CA3AF" strokeWidth="2.67" strokeLinecap="round"/>
              </svg>
            </div>
          </div>

          {/* PIN Input Boxes */}
          <div className="w-72 h-16 relative flex justify-center items-center gap-4">
            {[0, 1, 2, 3].map((index) => (
              <input
                key={index}
                id={`pin-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={pin[index]}
                onChange={(e) => handlePinChange(index, e.target.value)}
                className="w-16 h-16 bg-zinc-100 border-2 border-gray-300 text-center text-2xl font-bold font-[var(--font-nunito)] text-black focus:outline-none focus:border-sky-400"
                style={{
                  borderRadius: index === 0 ? '8px 0 0 8px' : index === 3 ? '0 8px 8px 0' : '0'
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
