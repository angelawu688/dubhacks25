"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";

export default function CollectionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [collection, setCollection] = useState<any>(null);
  const [isWishlist, setIsWishlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showInfoModal, setShowInfoModal] = useState(false);

  useEffect(() => {
    loadCollection();
  }, [params.id]);

  const loadCollection = async () => {
    try {
      const id = params.id as string;

      // Check if it's "my-collection" from API
      if (id === 'my-collection') {
        const response = await fetch('/api/collection');
        const data = await response.json();
        if (data.success) {
          setCollection({
            name: 'My Collection',
            cards: data.cards,
            total_value: data.total_value,
            total_items: data.total_items,
          });
          setLoading(false);
          return;
        }
      }

      // Check for hardcoded wishlist IDs
      if (id === 'rare-pokemon-wishlist') {
        setCollection({
          name: 'Rare Pokémon',
          cards: [
            { name: 'Bulbasaur', image: '/bulbasaur.webp', price: 9.14 },
            { name: 'Bulbasaur', image: '/bulbasaur.webp', price: 9.14 },
            { name: 'Bulbasaur', image: '/bulbasaur.webp', price: 9.14 },
          ],
          total_value: 27.42,
          total_items: 3,
        });
        setIsWishlist(true);
        setLoading(false);
        return;
      }

      if (id === 'legendary-cards-wishlist') {
        setCollection({
          name: 'Legendary Cards',
          cards: [
            { name: 'Bulbasaur', image: '/bulbasaur.webp', price: 9.14 },
            { name: 'Bulbasaur', image: '/bulbasaur.webp', price: 9.14 },
          ],
          total_value: 18.28,
          total_items: 2,
        });
        setIsWishlist(true);
        setLoading(false);
        return;
      }

      // Check localStorage collections
      const collections = JSON.parse(localStorage.getItem('userCollections') || '[]');
      let found = collections.find((c: any) => c.id === id);

      if (!found) {
        // Check wishlists
        const wishlists = JSON.parse(localStorage.getItem('userWishlists') || '[]');
        found = wishlists.find((w: any) => w.id === id);
        if (found) {
          setIsWishlist(true);
        }
      }

      setCollection(found);
      setLoading(false);
    } catch (error) {
      console.error('Error loading collection:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full relative bg-white overflow-hidden flex items-center justify-center">
        <StatusBar />
        <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
          Loading collection...
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="min-h-screen w-full relative bg-white overflow-hidden flex items-center justify-center">
        <StatusBar />
        <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
          Collection not found
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const itemCount = collection.total_items || collection.cards?.length || 0;
  const totalValue = collection.total_value || 0;

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden">
      <StatusBar />

      {/* Header with Back Button */}
      <div className={`w-full h-12 fixed top-[44px] left-0 right-0 bg-white z-40 flex items-center px-5 max-w-md mx-auto ${showInfoModal ? 'opacity-20' : ''}`}>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Back button clicked, navigating to my-cards');
            router.push('/my-cards');
          }}
          className="w-10 h-10 mr-2 flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 rounded-full transition-colors cursor-pointer z-50"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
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
          {collection.name}
        </div>
      </div>

      {/* Stats Section */}
      <div className={`w-full px-6 py-5 mt-[91px] bg-white flex justify-between items-center ${showInfoModal ? 'opacity-20' : ''}`}>
        <div className="w-28 h-12 flex flex-col justify-start items-start gap-1">
          <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)]">
            Cards Owned
          </div>
          <div className="text-gray-500 text-xs font-normal font-[var(--font-nunito)]">
            {itemCount} item{itemCount !== 1 ? 's' : ''}
          </div>
        </div>
        <div className="w-16 h-14 flex flex-col justify-start items-start gap-1">
          <div className="flex items-center gap-1 text-right text-gray-500 text-xs font-normal font-[var(--font-nunito)]">
            Total Value
            <button
              onClick={() => setShowInfoModal(true)}
              className="w-3.5 h-3.5 flex items-center justify-center hover:opacity-70 transition-opacity"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="7" cy="7" r="6" stroke="#9CA3AF" strokeWidth="1.3"/>
                <path d="M7 6.5V10M7 4.5V4.51" stroke="#9CA3AF" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
          <div className="w-16 text-right text-green-700 text-base font-bold font-[var(--font-nunito)]">
            ${totalValue.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className={`px-5 py-6 mt-4 mx-5 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden ${showInfoModal ? 'opacity-20' : ''}`}>
        <div className="w-full flex flex-col gap-3">
          {itemCount === 0 ? (
            // Empty state
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-36 h-44 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden">
                <div className="w-36 h-11 left-0 bottom-0 absolute bg-white/90 rounded-bl-2xl rounded-br-2xl" />
                <div className="w-9 h-9 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                    <path d="M18 9V27M9 18H27" stroke="#D1D5DB" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>
            </div>
          ) : (
            // Cards display
            <div className="grid grid-cols-2 gap-3">
              {collection.cards.map((card: any, index: number) => (
                <div key={index} className="w-full flex flex-col gap-1">
                  <div className="w-full h-44 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden">
                    <img
                      src={card.image || "https://placehold.co/121x163"}
                      alt={card.name}
                      className="w-32 h-40 absolute left-[10px] top-[7px] object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 h-16 px-7 py-4 flex flex-col justify-start items-start gap-2.5">
                      <div className="absolute left-0 top-0 w-full p-2.5 flex flex-col justify-start items-start gap-2.5">
                        <div className="self-stretch h-11 bg-white/90 rounded-bl-2xl rounded-br-2xl" />
                      </div>
                      <div className="w-24 flex flex-col justify-start items-start relative z-10">
                        <div className="self-stretch text-black text-xs font-bold font-[var(--font-nunito)] truncate">
                          {card.name}
                        </div>
                        <div className="self-stretch text-left">
                          <span className="text-black text-xs font-normal font-[var(--font-nunito)]">Market Price </span>
                          <span className="text-green-700 text-xs font-bold font-[var(--font-nunito)]">${card.price?.toFixed(2) || '0.00'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Cards Button - Only for wishlists */}
      {isWishlist && (
        <div className="fixed left-[230px] bottom-[110px] z-30">
          <button
            onClick={() => router.push('/add-to-wishlist')}
            className="px-6 py-2 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-sky-400 flex justify-center items-center gap-2.5 overflow-hidden hover:bg-sky-50 active:scale-95 transition-all"
          >
            <div className="text-center text-black text-xs font-medium font-['Inter']">
              Add Cards
            </div>
          </button>
        </div>
      )}

      <BottomNavigation />

      {/* Info Modal */}
      {showInfoModal && (
        <>
          {/* Invisible clickable overlay to close modal */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowInfoModal(false)}
          />

          {/* Character and Speech Bubble */}
          <div className="fixed left-[42px] top-[162px] z-50 flex flex-col items-start pointer-events-none animate-slide-in-left">
            {/* Character Image */}
            <img
              className="w-32 h-56 object-contain"
              src="/character.png"
              alt="Character"
            />

            {/* Speech Bubble */}
            <div className="absolute left-[138px] top-[6px] w-36 h-16 px-4 py-2.5 bg-white rounded-3xl outline outline-1 outline-offset-[-1px] outline-sky-400 flex items-center shadow-lg">
              <div className="w-28 text-black text-xs font-normal font-[var(--font-nunito)]">
                This is the total price of all your cards in <span className="font-bold">{collection.name}!</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
