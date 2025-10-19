"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";
import TabSelector from "@/components/TabSelector";
import FilterChips from "@/components/FilterChips";
import CollectionCard from "@/components/CollectionCard";
import type { CollectionResponse, CardData } from "@/types/collection";

export default function AddWishlistPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTab, setSelectedTab] = useState<"collections" | "wishlists">("wishlists");
  const [collectionData, setCollectionData] = useState<CollectionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [userWishlists, setUserWishlists] = useState<any[]>([]);

  useEffect(() => {
    fetchCollectionData();
    loadUserWishlists();
  }, []);

  const fetchCollectionData = async () => {
    try {
      const response = await fetch('/api/collection');
      const data = await response.json();
      setCollectionData(data);
    } catch (error) {
      console.error('Error fetching collection:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserWishlists = () => {
    try {
      const wishlists = JSON.parse(localStorage.getItem('userWishlists') || '[]');
      setUserWishlists(wishlists);
    } catch (error) {
      console.error('Error loading user wishlists:', error);
    }
  };

  const handleCreate = async () => {
    if (name.trim()) {
      try {
        // Store the new wishlist in localStorage
        const wishlists = JSON.parse(localStorage.getItem('userWishlists') || '[]');
        wishlists.push({
          id: Date.now().toString(),
          name: name.trim(),
          description: description.trim(),
          cards: [],
          createdAt: new Date().toISOString()
        });
        localStorage.setItem('userWishlists', JSON.stringify(wishlists));

        console.log("Created wishlist:", { name, description });
        router.push("/my-cards");
      } catch (error) {
        console.error("Error creating wishlist:", error);
      }
    }
  };

  // Different data for collections vs wishlists
  const stats = {
    collections: {
      label: "Cards Owned",
      count: `${collectionData?.total_items || 0} of 1025`,
      totalValue: `$${collectionData?.total_value.toFixed(2) || '0.00'}`,
    },
    wishlists: {
      label: "Cards Wanted",
      count: "5 of 1025",
      totalValue: "$25.00",
    },
  };

  const currentStats = stats[selectedTab];

  return (
    <>
      {/* Background page (My Cards - Wishlist Tab) */}
      <div className="min-h-screen w-full relative bg-white overflow-hidden">
        <StatusBar />

        {/* Tab Selector */}
        <div className="pt-[90px] px-5">
          <TabSelector selectedTab={selectedTab} onTabChange={setSelectedTab} />
        </div>

        {/* Main Content Container */}
        <div className="px-5 mt-2.5 flex flex-col gap-2.5">
          {/* Filter Chips and Stats Section Combined */}
          <div className="flex flex-col gap-2">
            {/* Filter Chips */}
            <div className="w-full h-8">
              <FilterChips />
            </div>

            {/* Stats Section */}
            <div className="w-full h-20 px-6 bg-white flex justify-between items-center">
              <div className="w-28 h-12 flex flex-col justify-start items-start gap-1">
                <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)]">
                  {currentStats.label}
                </div>
                <div className="text-gray-500 text-xs font-normal font-[var(--font-nunito)]">
                  {currentStats.count}
                </div>
              </div>
              <div className="w-16 h-14 flex flex-col justify-start items-start gap-1">
                <div className="text-right text-gray-500 text-xs font-normal font-[var(--font-nunito)]">
                  Total Value
                </div>
                <div className="w-16 text-right text-green-700 text-base font-bold font-[var(--font-nunito)]">
                  {currentStats.totalValue}
                </div>
              </div>
            </div>
          </div>

          {/* Wishlists Grid */}
          <div className="px-4 pt-4 pb-4 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 flex flex-col gap-1">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
                  Loading wishlists...
                </div>
              </div>
            ) : (
              <>
                <CollectionCard
                  name="Rare Pokémon"
                  itemCount={3}
                  value={15.00}
                  images={[
                    "/bulbasaur.webp",
                    "/bulbasaur.webp"
                  ]}
                />
                <CollectionCard
                  name="Legendary Cards"
                  itemCount={2}
                  value={10.00}
                  images={[
                    "/bulbasaur.webp",
                    "/bulbasaur.webp"
                  ]}
                />
                {userWishlists.map((wishlist) => {
                  const hasCards = wishlist.cards && wishlist.cards.length > 0;
                  return (
                    <div key={wishlist.id} className="w-full h-40 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden">
                      {hasCards && wishlist.cards.slice(0, 2).map((card: any, index: number) => (
                        <div
                          key={index}
                          className="absolute"
                          style={{
                            left: `${11 + index * 20}px`,
                            top: '8px',
                            width: '100px',
                            height: '137px',
                            opacity: 0
                          }}
                        >
                          <img
                            src={card.image || "https://placehold.co/100x137"}
                            alt={`Card ${index + 1}`}
                            className="w-24 h-36 object-cover"
                          />
                        </div>
                      ))}
                      <div className="absolute left-[156px] top-[97px] w-36 flex flex-col gap-2.5">
                        <div className="flex justify-between items-center">
                          <div className="text-black text-xs font-medium font-['Inter']">
                            {wishlist.name}
                          </div>
                          <div className="text-zinc-600 text-xs font-medium font-['Inter']">
                            {wishlist.cards?.length || 0} items
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="text-black text-xs font-medium font-['Inter']">
                            Value
                          </div>
                          <div className="text-green-700 text-xs font-medium font-['Inter']">
                            ${(0).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <CollectionCard
                  name="Add New Wishlist"
                  itemCount={0}
                  value={0}
                  images={[]}
                  emptyClickRoute="/add-wishlist"
                />
              </>
            )}
          </div>
        </div>

        <BottomNavigation />
      </div>

      {/* Overlay */}
      <div className="fixed inset-0 bg-gray-400 opacity-20 z-40" onClick={() => router.back()} />

      {/* Bottom Sheet */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-[469px] bg-white rounded-t-3xl overflow-hidden z-50">
        {/* Handle Bar */}
        <div className="w-10 h-1 mx-auto mt-2.5 bg-gray-200 rounded-[10px]" />

        {/* Header */}
        <div className="px-5 py-4 flex justify-between items-center">
          <div className="text-black text-base font-bold font-[var(--font-nunito)]">
            New wishlist
          </div>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className={`text-base font-bold font-[var(--font-nunito)] ${
              name.trim() ? "text-sky-500" : "text-gray-300"
            }`}
          >
            Create
          </button>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gray-200" />

        {/* Form */}
        <div className="px-6 py-6 flex flex-col gap-6">
          {/* Name Field */}
          <div className="flex flex-col gap-2.5">
            <div className="text-black text-base font-bold font-[var(--font-nunito)]">
              Name <span className="text-red-600">*</span>
            </div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 24))}
              placeholder="Ex: Dream cards"
              className="w-full pl-4 pr-3.5 py-4 bg-white rounded-xl outline outline-1 outline-offset-[-1px] outline-gray-200 text-black text-xs font-normal font-[var(--font-nunito)] placeholder:text-gray-400"
            />
            <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
              {name.length}/24
            </div>
          </div>

          {/* Description Field */}
          <div className="flex flex-col gap-2.5">
            <div className="text-black text-base font-bold font-[var(--font-nunito)]">
              Description (optional)
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 90))}
              placeholder="Ex: Cards I want to collect someday"
              className="w-full pl-4 pr-3.5 py-4 bg-white rounded-xl outline outline-1 outline-offset-[-1px] outline-gray-200 text-black text-xs font-normal font-[var(--font-nunito)] placeholder:text-gray-400"
            />
            <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
              {description.length}/90
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
