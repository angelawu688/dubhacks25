"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface WalletCardProps {
  isModalOpen?: boolean;
}

export default function WalletCard({ isModalOpen = false }: WalletCardProps) {
  const router = useRouter();
  const [budget, setBudget] = useState(25.00);

  useEffect(() => {
    loadBudget();
  }, []);

  const loadBudget = async () => {
    try {
      const response = await fetch('/api/budget');
      const data = await response.json();
      if (data.success) {
        setBudget(data.budget);
      }
    } catch (error) {
      console.error('Error loading budget:', error);
    }
  };

  return (
    <div className={`self-stretch h-44 relative bg-sky-500 rounded-3xl overflow-hidden transition-opacity ${isModalOpen ? 'opacity-20' : ''}`}>
      <div className="left-[22px] top-[20px] absolute text-center justify-start text-white text-xl font-extrabold font-['Nunito']">
        My wallet
      </div>
      <div className="left-[22px] top-[124px] absolute text-center justify-start text-white text-base font-bold font-['Nunito']">
        Available Balance
      </div>
      <div className="left-[22px] top-[56px] absolute inline-flex justify-start items-center gap-32">
        <div className="text-center justify-start text-white text-5xl font-extrabold font-['Nunito']">
          ${budget.toFixed(2)}
        </div>
        <button
          onClick={() => router.push('/add-budget')}
          className="w-9 h-9 relative bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 active:scale-95 transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 3.75V14.25M3.75 9H14.25" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
