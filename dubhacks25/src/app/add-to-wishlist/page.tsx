"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";

interface CardData {
  name: string;
  price: number;
  url: string;
  image: string;
}

interface RecommendedCardsResponse {
  cards: CardData[];
  total_cards: number;
}

export default function AddToWishlistPage() {
  const router = useRouter();
  const [budget, setBudget] = useState(25);
  const [searchQuery, setSearchQuery] = useState("");
  const [showInfoTooltip, setShowInfoTooltip] = useState(false);
  const [recommendedCards, setRecommendedCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCards, setSelectedCards] = useState<Set<number>>(new Set());

  const fetchRecommendedCards = async () => {
    try {
      const response = await fetch('/api/recommended-cards');
      const data: RecommendedCardsResponse = await response.json();
      // Filter cards within budget
      const filteredCards = data.cards.filter(card => card.price <= budget);
      setRecommendedCards(filteredCards.slice(0, 4)); // Show top 4 cards
    } catch (error) {
      console.error('Error fetching recommended cards:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendedCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [budget]); // Re-fetch when budget changes

  const toggleCardSelection = (index: number) => {
    setSelectedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden pb-24">
      <StatusBar />

      {/* Header with Back Button */}
      <div className={`w-full h-12 fixed top-[44px] left-0 right-0 bg-white z-40 flex items-center px-5 max-w-md mx-auto ${showInfoTooltip ? 'opacity-50' : ''}`}>
        <button
          onClick={() => router.back()}
          className="w-5 h-5 mr-4"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M12.5 15L7.5 10L12.5 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
            />
          </svg>
        </button>
        <div className="flex-1 text-center text-black text-base font-bold font-[var(--font-nunito)] -ml-9">
          Add to wishlist
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-[106px] px-[18px] flex flex-col gap-3">
        {/* Search Bar */}
        <div className={`px-4 py-3 bg-slate-50 rounded-3xl flex items-center gap-4 ${showInfoTooltip ? 'opacity-50' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2" className="text-black" />
            <line x1="13.5" y1="13.5" x2="17.5" y2="17.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-black" />
          </svg>
          <input
            type="text"
            placeholder="Search by card name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-base font-bold font-[var(--font-nunito)] text-gray-900 placeholder:text-gray-400 outline-none"
          />
        </div>

        {/* Budget Slider */}
        <div className={`px-4 pt-4 pb-[0.85px] bg-white rounded-xl outline outline-[0.85px] outline-offset-[-0.85px] outline-gray-200 flex flex-col gap-3.5 relative ${showInfoTooltip ? 'z-40' : ''}`}>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <div className="text-black text-base font-bold font-[var(--font-nunito)]">
                Set budget
              </div>
              <button
                onClick={() => setShowInfoTooltip(!showInfoTooltip)}
                className="focus:outline-none"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" className="text-gray-900" />
                  <line x1="7" y1="6" x2="7" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-gray-900" />
                  <circle cx="7" cy="4" r="0.5" fill="currentColor" className="text-gray-900" />
                </svg>
              </button>
            </div>
            <div className="text-sky-500 text-base font-bold font-[var(--font-nunito)]">
              ${budget}
            </div>
          </div>

          {/* Info Tooltip */}
          {showInfoTooltip && (
            <div className="absolute left-32 top-1.5 z-10">
              <div className="w-36 bg-white rounded-3xl outline outline-1 outline-offset-[-1px] outline-sky-400 px-4 py-3 shadow-lg">
                <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
                  This is to find cards in this price range!
                </div>
              </div>
            </div>
          )}

          {/* Character Animation */}
          {showInfoTooltip && (
            <div className="fixed right-4 bottom-48 z-50 animate-slide-in-right">
              <img
                src="/character.png"
                alt="Helper character"
                className="w-40 h-64 object-contain"
              />
            </div>
          )}
          <div className="relative h-3.5 mb-3">
            <div className="w-full h-3.5 bg-gray-200 rounded-full" />
            <input
              type="range"
              min="0"
              max="300"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="absolute top-0 left-0 w-full h-3.5 opacity-0 cursor-pointer"
            />
            <div
              className="absolute top-0 h-3.5 bg-gray-950 rounded-full pointer-events-none"
              style={{ width: `${(budget / 300) * 100}%` }}
            />
            <div
              className="absolute top-0 w-3.5 h-3.5 bg-white rounded-full shadow border-[0.85px] border-gray-950 pointer-events-none -translate-x-1/2"
              style={{ left: `${(budget / 300) * 100}%` }}
            />
          </div>
        </div>

        {/* Top Recommended Cards Section */}
        <div className={`flex justify-between items-center mt-1 ${showInfoTooltip ? 'opacity-50' : ''}`}>
          <div className="text-black text-base font-bold font-[var(--font-nunito)]">
            Top recommended cards
          </div>
          <button className="px-2.5 py-1 bg-slate-50 rounded-[5px] outline outline-[0.64px] outline-offset-[-0.64px] outline-gray-200 flex items-center gap-2">
            <span className="text-black text-[7.62px] font-bold font-[var(--font-nunito)]">
              Most popular
            </span>
            <svg width="6" height="4" viewBox="0 0 6 4" fill="none">
              <path d="M1 1L3 3L5 1" stroke="currentColor" strokeWidth="1.27" strokeLinecap="round" className="text-sky-400" />
            </svg>
          </button>
        </div>

        {/* Cards Grid */}
        <div className={`flex justify-center mt-2 ${showInfoTooltip ? 'opacity-50' : ''}`}>
          <div className="w-full max-w-[304px] grid grid-cols-2 gap-x-4 gap-y-3">
            {loading ? (
              <div className="col-span-2 flex items-center justify-center py-8">
                <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
                  Loading cards...
                </div>
              </div>
            ) : recommendedCards.length === 0 ? (
              <div className="col-span-2 flex items-center justify-center py-8">
                <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
                  No cards found within your budget
                </div>
              </div>
            ) : (
              recommendedCards.map((card, index) => {
                const isSelected = selectedCards.has(index);
                return (
                  <div
                    key={index}
                    className="w-full flex flex-col gap-1"
                  >
                    <div className="h-44 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden">
                      <img
                        src={`/${card.image}`}
                        alt={card.name}
                        className="w-28 h-40 absolute left-[15px] top-[11px] object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://placehold.co/111x155";
                        }}
                      />

                      {/* Plus Button */}
                      <button
                        onClick={() => toggleCardSelection(index)}
                        className={`absolute right-[6px] top-[6px] w-8 h-8 rounded-full shadow-[0px_2px_4px_-2px_rgba(0,0,0,0.10)] shadow-md flex items-center justify-center hover:opacity-80 active:scale-95 transition-all ${
                          isSelected ? 'bg-sky-500' : 'bg-white'
                        }`}
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="w-7 h-7">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" className={isSelected ? 'text-white' : 'text-gray-200'}/>
                          <line x1="12" y1="7" x2="12" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={isSelected ? 'text-white' : 'text-gray-200'}/>
                          <line x1="7" y1="12" x2="17" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={isSelected ? 'text-white' : 'text-gray-200'}/>
                        </svg>
                      </button>

                      {/* Card Info Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 h-16 px-7 py-4 flex flex-col justify-start items-start gap-2.5">
                        <div className="absolute left-0 top-0 w-full p-2.5 flex flex-col justify-start items-start gap-2.5 pointer-events-none">
                          <div className="self-stretch h-11 bg-white/90 rounded-bl-2xl rounded-br-2xl"/>
                        </div>
                        <div className="w-24 flex flex-col justify-start items-start relative z-10">
                          <div className="self-stretch text-black text-xs font-bold font-[var(--font-nunito)] truncate">
                            {card.name}
                          </div>
                          <div className="self-stretch text-left">
                            <span className="text-black text-xs font-normal font-[var(--font-nunito)]">Market Price </span>
                            <span className="text-green-700 text-xs font-bold font-[var(--font-nunito)]">${card.price.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
