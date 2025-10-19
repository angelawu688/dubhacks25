"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";

export default function SaveToCollectionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cardName = searchParams.get('card');
  const [userCollections, setUserCollections] = useState<any[]>([]);
  const [apiCollection, setApiCollection] = useState<any>(null);

  useEffect(() => {
    loadUserCollections();
    loadApiCollection();
  }, []);

  const loadUserCollections = () => {
    try {
      const collections = JSON.parse(localStorage.getItem('userCollections') || '[]');
      setUserCollections(collections);
    } catch (error) {
      console.error('Error loading user collections:', error);
    }
  };

  const loadApiCollection = async () => {
    try {
      const response = await fetch('/api/collection');
      const data = await response.json();
      if (data.success) {
        setApiCollection({
          name: 'My Collection',
          itemCount: data.total_items,
          value: data.total_value,
          images: data.cards.slice(0, 2).map((card: any) => card.image)
        });
      }
    } catch (error) {
      console.error('Error loading API collection:', error);
    }
  };

  const handleSelectCollection = async (collectionId: string) => {
    if (cardName) {
      try {
        const response = await fetch('/api/collection/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pokemon: cardName }),
        });

        if (response.ok) {
          alert(`${cardName} added to collection!`);
          router.push('/my-cards');
        }
      } catch (error) {
        console.error('Error adding to collection:', error);
      }
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden">
      <StatusBar />

      {/* Header with Back Button */}
      <div className="w-full h-12 fixed top-[44px] left-0 right-0 bg-white z-40 flex items-center max-w-md mx-auto">
        <button
          onClick={() => router.back()}
          className="w-5 h-5 ml-5 mr-4"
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
          Save to collection
        </div>
      </div>

      {/* Instruction Text */}
      <div className="px-8 mt-[102px] mb-4">
        <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
          Select the collection you would like to save your scanned cards to.
        </div>
      </div>

      {/* Collections List */}
      <div className="px-4 pb-24">
        <div className="px-4 pt-4 pb-1 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 flex flex-col gap-1">
          {/* API Collection */}
          {apiCollection && (
            <button
              onClick={() => handleSelectCollection('api-collection')}
              className="w-full h-40 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden hover:bg-gray-50 active:scale-[0.98] transition-all"
            >
              {/* Images */}
              {apiCollection.images.map((image: string, index: number) => (
                <img
                  key={index}
                  className="w-24 h-36 absolute"
                  src={image || "https://placehold.co/100x137"}
                  alt={`Card ${index + 1}`}
                  style={{
                    left: `${11 + index * 20}px`,
                    top: '8px'
                  }}
                />
              ))}

              {/* Collection Info */}
              <div className="absolute left-[156px] top-[97px] w-36 flex flex-col gap-2.5">
                <div className="flex justify-between items-center">
                  <div className="text-black text-xs font-medium font-['Inter']">
                    {apiCollection.name}
                  </div>
                  <div className="text-zinc-600 text-xs font-medium font-['Inter']">
                    {apiCollection.itemCount} items
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-black text-xs font-medium font-['Inter']">
                    Value
                  </div>
                  <div className="text-green-700 text-xs font-medium font-['Inter']">
                    ${apiCollection.value.toFixed(2)}
                  </div>
                </div>
              </div>
            </button>
          )}

          {/* User Collections */}
          {userCollections.map((collection) => {
            const hasCards = collection.cards && collection.cards.length > 0;
            return (
              <button
                key={collection.id}
                onClick={() => handleSelectCollection(collection.id)}
                className="w-full h-40 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden hover:bg-gray-50 active:scale-[0.98] transition-all"
              >
                {/* Images - hidden if no cards */}
                {hasCards && collection.cards.slice(0, 2).map((card: any, index: number) => (
                  <img
                    key={index}
                    className="w-24 h-36 absolute"
                    src={card.image || "https://placehold.co/100x137"}
                    alt={`Card ${index + 1}`}
                    style={{
                      left: `${11 + index * 20}px`,
                      top: '8px'
                    }}
                  />
                ))}

                {/* Collection Info */}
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

          {/* Add New Collection Button */}
          <button
            onClick={() => router.push('/add-collection')}
            className="w-full h-40 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden hover:bg-gray-50 active:scale-[0.98] transition-all"
          >
            {/* Plus Icon */}
            <div className="w-9 h-9 absolute left-[138px] top-[59px] flex items-center justify-center">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="28" height="28" x="2.92" y="2.92" fill="#E5E7EB" rx="4"/>
                <rect width="14" height="14" x="10.21" y="10.21" fill="#E5E7EB" rx="2"/>
              </svg>
            </div>
          </button>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
