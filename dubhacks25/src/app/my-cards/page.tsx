"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";
import TabSelector from "@/components/TabSelector";
import FilterChips from "@/components/FilterChips";
import CollectionCard from "@/components/CollectionCard";
import type { CollectionResponse, CardData } from "@/types/collection";

export default function MyCardsPage() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<"collections" | "wishlists">("collections");
  const [collectionData, setCollectionData] = useState<CollectionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [userCollections, setUserCollections] = useState<any[]>([]);
  const [userWishlists, setUserWishlists] = useState<any[]>([]);

  useEffect(() => {
    fetchCollectionData();
    loadUserCollections();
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

  const loadUserCollections = () => {
    try {
      const collections = JSON.parse(localStorage.getItem('userCollections') || '[]');
      setUserCollections(collections);
    } catch (error) {
      console.error('Error loading user collections:', error);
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

  // Different data for collections vs wishlists
  const stats = {
    collections: {
      label: "Cards Owned",
      count: `${collectionData?.total_items || 0} of 1025`,
      totalValue: `$${(collectionData?.total_value ?? 0).toFixed(2)}`,
    },
    wishlists: {
      label: "Cards Wanted",
      count: "5 of 1025",
      totalValue: "$25.00",
    },
  };

  const currentStats = stats[selectedTab];

  // Group cards into collections
  const groupedCards = collectionData?.cards?.reduce((acc: { [key: string]: CardData[] }, card) => {
    // Group by first letter or create a single collection
    const collectionName = "My Collection";
    if (!acc[collectionName]) {
      acc[collectionName] = [];
    }
    acc[collectionName].push(card);
    return acc;
  }, {}) ?? {};

  return (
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

        {/* Collections Grid */}
        <div className="px-4 pt-4 pb-4 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 flex flex-col gap-1">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500 text-sm font-[var(--font-nunito)]">
                Loading collection...
              </div>
            </div>
          ) : selectedTab === "collections" ? (
            <>
              {Object.entries(groupedCards).map(([collectionName, cards]) => {
                const totalValue = cards.reduce((sum, card) => sum + card.price, 0);
                const images = cards.slice(0, 2).map(card => card.image);

                return (
                  <CollectionCard
                    key={collectionName}
                    name={collectionName}
                    itemCount={cards.length}
                    value={totalValue}
                    images={images}
                    collectionId="my-collection"
                  />
                );
              })}
              {userCollections.map((collection) => {
                // Empty collections should show without images but with name/stats
                const hasCards = collection.cards && collection.cards.length > 0;
                return (
                  <button
                    key={collection.id}
                    onClick={() => router.push(`/collection/${collection.id}`)}
                    className="w-full h-40 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden cursor-pointer hover:bg-gray-50 active:scale-[0.98] transition-all"
                  >
                    {/* Images - hidden if no cards */}
                    {hasCards && collection.cards.slice(0, 2).map((card: any, index: number) => (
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

                    {/* Collection Info - always show */}
                    <div className="absolute left-[156px] top-[97px] w-36 flex flex-col gap-2.5">
                      <div className="flex justify-between items-center">
                        <div className="text-black text-xs font-medium font-['Inter']">
                          {collection.name}
                        </div>
                        <div className="text-zinc-600 text-xs font-medium font-['Inter']">
                          {collection.cards?.length || 0} items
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
                  </button>
                );
              })}
              <CollectionCard
                name="Add New Collection"
                itemCount={0}
                value={0}
                images={[]}
                emptyClickRoute="/add-collection"
              />
            </>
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
                collectionId="rare-pokemon-wishlist"
              />
              <CollectionCard
                name="Legendary Cards"
                itemCount={2}
                value={10.00}
                images={[
                  "/bulbasaur.webp",
                  "/bulbasaur.webp"
                ]}
                collectionId="legendary-cards-wishlist"
              />
              {userWishlists.map((wishlist) => {
                // Empty wishlists should show without images but with name/stats
                const hasCards = wishlist.cards && wishlist.cards.length > 0;
                return (
                  <button
                    key={wishlist.id}
                    onClick={() => router.push(`/collection/${wishlist.id}`)}
                    className="w-full h-40 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden cursor-pointer hover:bg-gray-50 active:scale-[0.98] transition-all"
                  >
                    {/* Images - hidden if no cards */}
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

                    {/* Wishlist Info - always show */}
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
                  </button>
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
  );
}
