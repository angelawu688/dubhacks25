"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

interface CardData {
  name: string;
  price: number;
  budget: number;
  advice: string;
}

interface CardPreviewProps {
  imageData: string;
  onRetake: () => void;
  isAnalyzing: boolean;
  cardData: CardData | null;
  onAddToCollection?: () => void;
  onAddToWishlist?: () => void;
}

export default function CardPreview({ imageData, onRetake, isAnalyzing, cardData, onAddToCollection, onAddToWishlist }: CardPreviewProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    // Play audio when cardData becomes available and hasn't been played yet
    if (cardData && !isAnalyzing && !hasPlayedRef.current) {
      hasPlayedRef.current = true;
      playCardPreviewAudio(cardData.advice);
    }

    // Reset when a new scan starts
    if (isAnalyzing) {
      hasPlayedRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setIsPlayingAudio(false);
    }
  }, [cardData, isAnalyzing]);

  const playCardPreviewAudio = async (text: string) => {
    try {
      setIsPlayingAudio(true);

      const response = await fetch('/api/card-preview-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          voice_id: '8uUAZkES2uIa7xDhDXSx',
        }),
      });

      const data = await response.json();

      if (data.success && data.audio) {
        // Convert base64 to audio blob
        const audioData = atob(data.audio);
        const audioArray = new Uint8Array(audioData.length);
        for (let i = 0; i < audioData.length; i++) {
          audioArray[i] = audioData.charCodeAt(i);
        }
        const audioBlob = new Blob([audioArray], { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);

        // Create and play audio
        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        audio.onended = () => {
          setIsPlayingAudio(false);
          URL.revokeObjectURL(audioUrl);
        };
        audio.onerror = () => {
          setIsPlayingAudio(false);
          console.error('Error playing card preview audio');
        };

        await audio.play();
      }
    } catch (error) {
      console.error('Error fetching card preview audio:', error);
      setIsPlayingAudio(false);
    }
  };

  return (
    <div className="w-full h-full relative">
      {/* THIS NEEDS TO BE CHANGED SO THAT THE CAPTURED IMAGE IS PASSED THROUGH OCR*/}
      {/* Captured Image Background */}
      <div className="w-full h-full relative">
        <Image
          src={imageData}
          alt="Captured card"
          fill
          className="object-cover"
          unoptimized
        />
      </div>

      {/* Analysis Overlay */}
      {isAnalyzing && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mb-4 mx-auto" />
            <div className="text-white text-base font-bold font-[var(--font-nunito)]">
              Analyzing card...
            </div>
          </div>
        </div>
      )}

      {/* Card Info Card */}
      {!isAnalyzing && cardData && (
        <div className={`absolute left-3.5 right-3.5 bottom-32 bg-white/90 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg transition-all ${
          isPlayingAudio ? 'ring-2 ring-sky-400' : ''
        }`}>
          <div className="px-6 py-6">
            <div className="flex items-start gap-4">
              {/* Card Details */}
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <div className="text-black text-base font-bold font-[var(--font-nunito)]">
                    {cardData.name}
                  </div>
                  {isPlayingAudio && (
                    <div className="flex items-center gap-0.5">
                      <div className="w-1 h-3 bg-sky-400 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                      <div className="w-1 h-4 bg-sky-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                      <div className="w-1 h-3 bg-sky-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                    </div>
                  )}
                </div>
                <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
                  {cardData.advice}
                </div>
                <div className="flex items-center gap-1">
                  <div className="text-black text-base font-bold font-[var(--font-nunito)]">
                    Market price
                  </div>
                  <div>
                    <span className="text-green-700 text-base font-bold font-[var(--font-nunito)]">
                      ${cardData.price.toFixed(2)}
                    </span>
                    <span className="text-black text-base font-normal font-[var(--font-nunito)]">
                      {" "}ea.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Retake Button (Top Right) */}
      {!isAnalyzing && (
        <div className="absolute top-3 right-3">
          <button
            onClick={onRetake}
            className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 active:scale-95 transition-transform"
          >
            <div className="w-5 h-5 relative">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M6 2L3 6L6 10" />
                <path d="M21 12C21 7.03 16.97 3 12 3C10.07 3 8.28 3.63 6.83 4.71" />
              </svg>
            </div>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      {!isAnalyzing && cardData && (
        <div className="absolute left-0 right-0 bottom-8 flex justify-center items-center gap-8 px-8">
          <button
            onClick={onAddToCollection}
            className="flex-1 px-4 py-3 bg-white rounded-[10px] outline outline-1 outline-offset-[-1px] outline-gray-200 flex justify-center items-center hover:bg-gray-50 active:scale-95 transition-transform"
          >
            <div className="text-sky-500 text-xs font-bold font-[var(--font-nunito)]">
              Add to collection
            </div>
          </button>
          <button
            onClick={onAddToWishlist}
            className="flex-1 px-4 py-3 bg-white rounded-[10px] outline outline-1 outline-offset-[-1px] outline-gray-200 flex justify-center items-center hover:bg-gray-50 active:scale-95 transition-transform"
          >
            <div className="text-sky-500 text-xs font-bold font-[var(--font-nunito)]">
              Add to wishlist
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
