"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";

export default function ParentDashboardPage() {
  const router = useRouter();
  const [budget, setBudget] = useState(25.00);
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [addAmount, setAddAmount] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [lastAddedAmount, setLastAddedAmount] = useState(0);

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

  const handleAddBudget = async () => {
    if (!addAmount || parseFloat(addAmount) <= 0) return;

    try {
      const amountToAdd = parseFloat(addAmount);
      const response = await fetch('/api/budget/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: amountToAdd }),
      });

      const data = await response.json();
      if (data.success) {
        setBudget(data.budget);
        setLastAddedAmount(amountToAdd);
        setShowAddBudget(false);
        setAddAmount("");

        // Show confirmation message
        setShowConfirmation(true);
        setTimeout(() => {
          setShowConfirmation(false);
        }, 3000);
      }
    } catch (error) {
      console.error('Error adding budget:', error);
      alert('Failed to add budget. Please try again.');
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden">
      <StatusBar />

      {/* Header with Back Button */}
      <div className="w-full h-12 fixed top-[44px] left-0 right-0 bg-white z-50 flex items-center max-w-md mx-auto">
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Back button clicked, navigating to home');
            router.replace('/');
          }}
          className="w-12 h-12 ml-2 mr-1 flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 rounded-full transition-colors cursor-pointer z-50"
        >
          <svg width="24" height="24" viewBox="0 0 20 20" fill="none">
            <path
              d="M12.5 15L7.5 10L12.5 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-600"
            />
          </svg>
        </button>
        <div className="flex-1 text-center text-black text-base font-bold font-[var(--font-nunito)] -ml-12">
          Parent Dashboard
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-[96px] px-5 pb-24">
        {/* Balance Cards */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 h-28 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden">
            <div className="px-5 pt-4 flex flex-col gap-2.5">
              <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                Available Balance
              </div>
              <div className="text-green-700 text-xl font-extrabold font-[var(--font-nunito)]">
                ${budget.toFixed(2)}
              </div>
              <button
                onClick={() => setShowAddBudget(true)}
                className="text-sky-500 text-xs font-bold font-[var(--font-nunito)] text-left hover:text-sky-600 active:scale-95 transition-all"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex-1 h-28 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden">
            <div className="px-5 pt-4 flex flex-col gap-2.5">
              <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                All-time Deposits
              </div>
              <div className="text-green-700 text-xl font-extrabold font-[var(--font-nunito)]">
                $55.00
              </div>
              <div className="text-gray-400 text-xs font-bold font-[var(--font-nunito)]">
                Total funds ever added
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="mb-4">
          <div className="text-black text-base font-bold font-[var(--font-nunito)] mb-3">
            Recent Activity
          </div>
        </div>

        {/* Activity List */}
        <div className="p-4 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 flex flex-col gap-4">
          {/* Card Scanned */}
          <div className="h-20 rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden flex items-center px-4">
            <img className="w-12 h-16" src="/bulbasaur.webp" alt="Bulbasaur" />
            <div className="flex-1 ml-4 flex flex-col gap-2">
              <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                Card scanned
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                Bulbasaur
              </div>
            </div>
            <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
              2 hours ago
            </div>
          </div>

          {/* Purchase */}
          <div className="h-20 rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden flex items-center px-4">
            <img className="w-11 h-14" src="/bulbasaur.webp" alt="Pikachu" />
            <div className="flex-1 ml-4 flex flex-col gap-2">
              <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                Purchased
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                Pikachu
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="text-red-600 text-xs font-bold font-[var(--font-nunito)]">
                $2.95
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                1 day ago
              </div>
            </div>
          </div>

          {/* Deposit */}
          <div className="h-20 rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden flex items-center px-4">
            <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="10" cy="10" r="3" stroke="#16A34A" strokeWidth="1.67"/>
              </svg>
            </div>
            <div className="flex-1 ml-4 flex flex-col gap-2">
              <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                Deposit
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                Weekly allowance
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="text-green-700 text-xs font-bold font-[var(--font-nunito)]">
                +$20.00
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                3 days ago
              </div>
            </div>
          </div>

          {/* Purchase 2 */}
          <div className="h-20 rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden flex items-center px-4">
            <img className="w-11 h-14" src="/bulbasaur.webp" alt="Eevee" />
            <div className="flex-1 ml-4 flex flex-col gap-2">
              <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                Purchased
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                Eevee
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="text-red-600 text-xs font-bold font-[var(--font-nunito)]">
                $0.10
              </div>
              <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                4 days ago
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />

      {/* Confirmation Message */}
      {showConfirmation && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
          <div className="bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="9" stroke="white" strokeWidth="2"/>
              <path d="M6 10L9 13L14 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div className="font-bold font-[var(--font-nunito)]">
              Successfully added ${lastAddedAmount.toFixed(2)} to budget!
            </div>
          </div>
        </div>
      )}

      {/* Add Budget Modal */}
      {showAddBudget && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-gray-400 opacity-20 z-40"
            onClick={() => setShowAddBudget(false)}
          />

          {/* Bottom Sheet */}
          <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white rounded-t-3xl overflow-hidden z-50 pb-8">
            {/* Handle Bar */}
            <div className="w-10 h-1 mx-auto mt-2.5 bg-gray-200 rounded-[10px]" />

            {/* Header */}
            <div className="px-5 py-4 flex justify-between items-center">
              <div className="text-black text-base font-bold font-[var(--font-nunito)]">
                Add to Budget
              </div>
              <button
                onClick={handleAddBudget}
                disabled={!addAmount || parseFloat(addAmount) <= 0}
                className={`text-base font-bold font-[var(--font-nunito)] ${
                  addAmount && parseFloat(addAmount) > 0 ? "text-sky-500" : "text-gray-300"
                }`}
              >
                Add
              </button>
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-gray-200" />

            {/* Form */}
            <div className="px-6 py-6">
              <div className="flex flex-col gap-2.5">
                <div className="text-black text-base font-bold font-[var(--font-nunito)]">
                  Amount <span className="text-red-600">*</span>
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-black text-base font-bold font-[var(--font-nunito)]">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={addAmount}
                    onChange={(e) => setAddAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-4 bg-white rounded-xl outline outline-1 outline-offset-[-1px] outline-gray-200 text-black text-base font-normal font-[var(--font-nunito)] placeholder:text-gray-400 focus:outline-sky-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
