"use client";

import { useState, useEffect } from "react";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";

interface CardData {
  name: string;
  price: number;
  url: string;
  image: string;
}

interface Purchase extends CardData {
  date: string;
  boughtAt: number;
  percentChange: number;
}

export default function LearnPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [isStartingConversation, setIsStartingConversation] = useState(false);
  const [isConversationActive, setIsConversationActive] = useState(false);

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleInfoClick = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setShowInfoModal(true);
  };

  const handleStartConversation = async () => {
    if (isStartingConversation || isConversationActive) return;

    setIsStartingConversation(true);
    try {
      const response = await fetch('/api/start-conversation', {
        method: 'POST',
      });
      const data = await response.json();

      if (data.success) {
        console.log('Conversation started successfully');
        setIsConversationActive(true);
        // The conversation will run in the background with audio I/O
      } else {
        console.error('Failed to start conversation:', data.error);
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
    } finally {
      setIsStartingConversation(false);
    }
  };

  const handleStopConversation = async () => {
    try {
      const response = await fetch('/api/stop-conversation', {
        method: 'POST',
      });
      const data = await response.json();

      if (data.success) {
        console.log('Conversation stopped successfully');
        setIsConversationActive(false);
      } else {
        console.error('Failed to stop conversation:', data.message);
      }
    } catch (error) {
      console.error('Error stopping conversation:', error);
    }
  };

  const fetchPurchases = async () => {
    try {
      const response = await fetch('/api/collection');
      const data = await response.json();

      if (data.success && data.cards && data.cards.length > 0) {
        // Get top 3 cards and add purchase data
        const topCards = data.cards.slice(0, 3).map((card: CardData, index: number) => {
          // Generate dates (most recent first)
          const daysAgo = index * 2 + 1; // 1, 3, 5 days ago
          const purchaseDate = new Date();
          purchaseDate.setDate(purchaseDate.getDate() - daysAgo);

          // Generate random bought price (slightly different from current)
          const percentChange = (Math.random() * 40 - 20); // -20% to +20%
          const boughtAt = card.price / (1 + percentChange / 100);

          return {
            ...card,
            date: purchaseDate.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            }),
            boughtAt: boughtAt,
            percentChange: percentChange,
          };
        });

        setPurchases(topCards);
      }
    } catch (error) {
      console.error('Error fetching purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden pb-24">
      <StatusBar />

      {/* Header with Logo */}
      <div className={`w-full h-12 px-36 py-[5px] fixed top-[44px] left-0 right-0 bg-white z-40 flex justify-center items-center ${showInfoModal ? 'opacity-20' : ''}`}>
        <img
          src="/logo.svg"
          alt="MeMe Logo"
          className="h-8 w-auto"
        />
      </div>

      {/* Main Content */}
      <div className="px-5 pt-[106px] flex flex-col gap-6">
        {/* Learn with Ash Section */}
        <div className={`flex flex-col gap-5 ${showInfoModal ? 'opacity-20' : ''}`}>
          <div className="h-6">
            <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)]">
              Learn with <span className="font-extrabold">Ash Ketchum</span>
            </div>
          </div>

          {/* Card 1 - Ask about collectibles */}
          <div className="h-24 pl-8 pr-3.5 pt-3.5 pb-[0.85px] relative bg-white rounded-2xl outline outline-[0.85px] outline-offset-[-0.85px] outline-gray-200">
            <div className="absolute left-2 top-[2.66px] text-sky-500 text-xl font-extrabold font-[var(--font-nunito)]">
              1
            </div>
            <div className="flex flex-col gap-[3px] pr-24">
              <div className="flex flex-col gap-1.5">
                <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)] leading-tight">
                  Curious to learn about your collectibles?
                </div>
                <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
                  Ask me about them!
                </div>
              </div>
            </div>
            {/* Character Image - Clickable */}
            <button
              onClick={handleStartConversation}
              disabled={isStartingConversation}
              className={`w-20 h-20 absolute right-3.5 top-3.5 bg-white rounded-full outline outline-[0.81px] outline-offset-[-0.81px] outline-gray-200 overflow-hidden hover:scale-105 active:scale-95 transition-transform cursor-pointer ${
                isStartingConversation ? 'opacity-50 animate-pulse' : ''
              }`}
            >
              <img
                className="w-14 h-20 absolute left-[6.49px] top-[4.87px] object-contain"
                src="/avatar-learn.png"
                alt="Ash"
              />
            </button>
            {/* Microphone Icon */}
            <div className="w-5 h-5 absolute right-[14px] bottom-[14.66px] bg-white rounded-full outline outline-1 outline-offset-[-1px] outline-gray-200 flex items-center justify-center pointer-events-none">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="6" y="1.33" width="4" height="8" rx="2" stroke="currentColor" strokeWidth="1.33" className="text-sky-500" />
                <path d="M3.33 6.67V8C3.33 10.21 5.12 12 7.33 12H8.67C10.88 12 12.67 10.21 12.67 8V6.67" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" className="text-sky-500" />
                <line x1="8" y1="12" x2="8" y2="14.67" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" className="text-sky-500" />
              </svg>
            </div>
          </div>

          {/* Card 2 - Daily tip */}
          <div className="h-24 pl-8 pr-3.5 pt-3.5 pb-[0.85px] relative bg-white rounded-2xl outline outline-[0.85px] outline-offset-[-0.85px] outline-gray-200">
            <div className="absolute left-2 top-[2.66px] text-sky-500 text-xl font-extrabold font-[var(--font-nunito)]">
              2
            </div>
            <div className="flex flex-col gap-[3px] pr-24">
              <div className="flex flex-col gap-1.5">
                <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)]">
                  Get your daily tip!
                </div>
                <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
                  Hear today's budgeting tip
                </div>
              </div>
            </div>
            {/* Character Image - Clickable */}
            <button
              onClick={handleStartConversation}
              disabled={isStartingConversation}
              className={`w-20 h-20 absolute right-3.5 top-3.5 bg-white rounded-full outline outline-[0.81px] outline-offset-[-0.81px] outline-gray-200 overflow-hidden hover:scale-105 active:scale-95 transition-transform cursor-pointer ${
                isStartingConversation ? 'opacity-50 animate-pulse' : ''
              }`}
            >
              <img
                className="w-14 h-20 absolute left-[6.49px] top-[4.87px] object-contain"
                src="/avatar-learn.png"
                alt="Ash"
              />
            </button>
            {/* Microphone Icon */}
            <div className="w-5 h-5 absolute right-[14px] bottom-[14.66px] bg-white rounded-full outline outline-1 outline-offset-[-1px] outline-gray-200 flex items-center justify-center pointer-events-none">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="6" y="1.33" width="4" height="8" rx="2" stroke="currentColor" strokeWidth="1.33" className="text-sky-500" />
                <path d="M3.33 6.67V8C3.33 10.21 5.12 12 7.33 12H8.67C10.88 12 12.67 10.21 12.67 8V6.67" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" className="text-sky-500" />
                <line x1="8" y1="12" x2="8" y2="14.67" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" className="text-sky-500" />
              </svg>
            </div>
          </div>
        </div>

        {/* My Purchases Section */}
        <div className="flex flex-col gap-5 relative">
          <div className={`h-6 ${showInfoModal ? 'opacity-20' : ''}`}>
            <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)]">
              My purchases
            </div>
          </div>

          {/* Purchase Cards */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
                Loading purchases...
              </div>
            </div>
          ) : purchases.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
                No purchases yet
              </div>
            </div>
          ) : (
            purchases.map((purchase, index) => (
              <div
                key={index}
                className={`h-24 px-3.5 pt-3.5 pb-[0.85px] bg-white rounded-2xl outline outline-[0.85px] outline-offset-[-0.85px] outline-gray-200 flex gap-9 ${
                  showInfoModal && selectedPurchase !== purchase ? 'opacity-20' : ''
                }`}
              >
                {/* Card Image */}
                <img
                  className="w-11 h-14 object-contain"
                  src={purchase.image}
                  alt={purchase.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://placehold.co/43x60";
                  }}
                />

                {/* Purchase Info */}
                <div className="flex-1 relative flex flex-col justify-center gap-2 pr-6">
                  <div className="flex justify-between items-end">
                    <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                      {purchase.name}
                    </div>
                    <div className="text-gray-400 text-xs font-normal font-[var(--font-nunito)]">
                      {purchase.date}
                    </div>
                  </div>
                  <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
                    You bought this at{" "}
                    <span className="font-semibold">${purchase.boughtAt.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-black text-xs font-bold font-[var(--font-nunito)]">
                      Now:{" "}
                      <span className="text-sky-500">${purchase.price.toFixed(2)}</span>
                    </div>

                    {/* Percentage Badge */}
                    <div
                      className={`h-5 px-1.5 rounded-full flex items-center gap-0.5 ${
                        purchase.percentChange >= 0 ? "bg-green-100" : "bg-red-100"
                      }`}
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        {purchase.percentChange >= 0 ? (
                          <>
                            <circle
                              cx="3"
                              cy="8.5"
                              r="1.5"
                              stroke="currentColor"
                              strokeWidth="1"
                              className="text-green-600"
                            />
                            <path
                              d="M1 8.5L5 3.5"
                              stroke="currentColor"
                              strokeWidth="1"
                              className="text-green-600"
                            />
                          </>
                        ) : (
                          <>
                            <circle
                              cx="8"
                              cy="5.5"
                              r="1.5"
                              stroke="currentColor"
                              strokeWidth="1"
                              className="text-red-600"
                            />
                            <path
                              d="M1 3.5L5 8.5"
                              stroke="currentColor"
                              strokeWidth="1"
                              className="text-red-600"
                            />
                          </>
                        )}
                      </svg>
                      <div
                        className={`text-[10px] font-bold font-[var(--font-nunito)] leading-none ${
                          purchase.percentChange >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {purchase.percentChange >= 0 ? "+" : ""}
                        {purchase.percentChange.toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {/* Info Icon - moved to bottom */}
                  <button
                    onClick={() => handleInfoClick(purchase)}
                    className="absolute right-0 bottom-2 w-4 h-4 flex items-center justify-center hover:opacity-70 transition-opacity z-10"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7" stroke="#9CA3AF" strokeWidth="1.5"/>
                      <path d="M8 7.5V11.5M8 5.5V5.51" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <BottomNavigation />

      {/* Floating Pause Button - shows when conversation is active */}
      {isConversationActive && (
        <button
          onClick={handleStopConversation}
          className="fixed bottom-32 right-5 z-50 w-16 h-16 bg-red-500 rounded-full shadow-lg flex items-center justify-center hover:bg-red-600 active:scale-95 transition-all animate-pulse"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="6" y="4" width="4" height="16" rx="1" fill="white" />
            <rect x="14" y="4" width="4" height="16" rx="1" fill="white" />
          </svg>
        </button>
      )}

      {/* Info Modal */}
      {showInfoModal && selectedPurchase && (
        <>
          {/* Invisible clickable overlay to close modal */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowInfoModal(false)}
          />

          {/* Character and Speech Bubble */}
          <div className="fixed right-4 bottom-32 z-50 flex flex-col items-end pointer-events-none animate-slide-in-right">
            {/* Character Image (flipped) */}
            <img
              className="w-36 h-60 object-contain transform scale-x-[-1]"
              src="/character.png"
              alt="Character"
            />

            {/* Speech Bubble */}
            <div className="absolute left-[-144px] top-6 w-36 h-14 px-4 py-3 bg-white rounded-3xl outline outline-1 outline-offset-[-1px] outline-sky-400 flex items-center shadow-lg">
              <div className="w-28 text-black text-xs font-normal font-[var(--font-nunito)]">
                Your {selectedPurchase.name} card has {selectedPurchase.percentChange >= 0 ? 'gone up' : 'gone down'} in value!
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
