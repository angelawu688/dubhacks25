"use client";

import { useState, useEffect } from "react";
import type { CollectionResponse } from "@/types/collection";

interface CollectionValueCardProps {
  onModalChange?: (show: boolean) => void;
}

export default function CollectionValueCard({ onModalChange }: CollectionValueCardProps) {
  const [collectionData, setCollectionData] = useState<CollectionResponse | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);

  useEffect(() => {
    fetchCollectionData();
  }, []);

  useEffect(() => {
    if (onModalChange) {
      onModalChange(showInfoModal);
    }
  }, [showInfoModal, onModalChange]);

  const fetchCollectionData = async () => {
    try {
      const response = await fetch('/api/collection');
      const data = await response.json();
      setCollectionData(data);
    } catch (error) {
      console.error('Error fetching collection:', error);
    }
  };

  const totalValue = collectionData?.total_value || 0;
  const previousValue = totalValue * 0.6; // Simulate 66% increase
  const increase = totalValue - previousValue;
  const percentIncrease = previousValue > 0 ? ((increase / previousValue) * 100).toFixed(0) : 0;

  return (
    <>
      <div className="w-full px-3.5 pt-3.5 pb-[0.85px] bg-white rounded-2xl outline outline-[0.85px] outline-offset-[-0.85px] outline-gray-200 flex flex-col gap-[3.42px]">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="text-gray-500 text-base font-bold font-[var(--font-nunito)]">
              Total Collection Value
            </div>
            <button
              onClick={() => setShowInfoModal(true)}
              className="w-4 h-4 flex items-center justify-center hover:opacity-70 transition-opacity"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="8" cy="8" r="7" stroke="#9CA3AF" strokeWidth="1.5"/>
                <path d="M8 7.5V11.5M8 5.5V5.51" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)]">
          ${totalValue.toFixed(2)}
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-2">
        <div className="flex items-center gap-2">
          <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
            This is up by ${increase.toFixed(2)} over the last day!
          </div>
          <div className="flex items-center gap-[3.42px]">
            <div className="w-2.5 h-2.5 relative overflow-hidden">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1 6L4 3L7 6" stroke="#16a34a" strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="text-green-600 text-xs font-normal font-[var(--font-nunito)]">
              +{percentIncrease}%
            </div>
          </div>
        </div>

        <button className="w-20 h-6 bg-sky-500 rounded-xl flex items-center justify-center">
          <span className="text-white text-xs font-bold font-[var(--font-nunito)]">
            Learn More
          </span>
        </button>
      </div>
    </div>

      {/* Info Modal */}
      {showInfoModal && (
        <>
          {/* Invisible clickable overlay to close modal */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowInfoModal(false)}
          />

          {/* Character and Speech Bubble */}
          <div className="fixed left-1/2 bottom-32 -translate-x-1/2 z-50 flex flex-col items-center pointer-events-none animate-slide-in-right">
            {/* Speech Bubble */}
            <div className="px-3 py-4 bg-white rounded-3xl outline outline-1 outline-offset-[-1px] outline-sky-400 flex justify-center items-center gap-2.5 overflow-hidden mb-4 shadow-lg">
              <div className="w-28 text-black text-xs font-normal font-[var(--font-nunito)]">
                Some of your cards raised in value!
              </div>
            </div>

            {/* Character Image */}
            <img
              className="w-32 h-56 object-contain"
              src="/character.png"
              alt="Character"
            />
          </div>
        </>
      )}
    </>
  );
}
