"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

interface CollectionCardProps {
  name: string;
  itemCount: number;
  value: number;
  images: string[];
  emptyClickRoute?: string; // Optional route for empty cards
  collectionId?: string; // ID for navigation to collection detail
}

export default function CollectionCard({ name, itemCount, value, images, emptyClickRoute = "/scan", collectionId }: CollectionCardProps) {
  const router = useRouter();

  const handleEmptyClick = () => {
    router.push(emptyClickRoute);
  };

  const handleCollectionClick = () => {
    if (collectionId) {
      router.push(`/collection/${collectionId}`);
    }
  };

  return (
    <div
      className={`w-full h-40 relative rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden ${images.length > 0 && collectionId ? 'cursor-pointer hover:bg-gray-50 active:scale-[0.98] transition-all' : ''}`}
      onClick={images.length > 0 && collectionId ? handleCollectionClick : undefined}
    >
      {images.length > 0 ? (
        <>
          {/* Card Images - Overlapping display */}
          {images.slice(0, 2).map((imageSrc, index) => (
            <div
              key={index}
              className="absolute"
              style={{
                left: `${11 + index * 20}px`,
                top: '8px',
                width: '100px',
                height: '137px',
              }}
            >
              <Image
                src={imageSrc}
                alt={`Card ${index + 1}`}
                width={100}
                height={137}
                className="object-cover"
                unoptimized
                onError={(e) => {
                  // Fallback to a placeholder if image fails to load
                  (e.target as HTMLImageElement).src = '/file.svg';
                }}
              />
            </div>
          ))}

          {/* Collection Info */}
          <div className="absolute left-[156px] top-[97px] w-36 flex flex-col gap-2.5">
            <div className="flex justify-between items-center">
              <div className="text-black text-xs font-medium font-['Inter']">
                {name}
              </div>
              <div className="text-zinc-600 text-xs font-medium font-['Inter']">
                {itemCount} item{itemCount !== 1 ? 's' : ''}
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="text-black text-xs font-medium font-['Inter']">
                Value
              </div>
              <div className="text-green-700 text-xs font-medium font-['Inter']">
                ${value.toFixed(2)}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Empty Collection - Plus Button */
        <button
          onClick={handleEmptyClick}
          className="w-full h-full flex items-center justify-center hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer"
        >
          <div className="w-12 h-12 rounded-full bg-sky-500 flex items-center justify-center hover:bg-sky-600 transition-colors">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
        </button>
      )}
    </div>
  );
}
