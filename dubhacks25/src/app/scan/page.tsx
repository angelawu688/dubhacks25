"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import CameraView from "@/components/CameraView";
import CardPreview from "@/components/CardPreview";

interface CardData {
  name: string;
  price: number;
  budget: number;
  advice: string;
}

export default function ScanPage() {
  const router = useRouter();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCapture = async (imageData: string) => {
    setCapturedImage(imageData);
    setIsAnalyzing(true);
    setError(null);

    try {
      // Convert base64 to blob
      const response = await fetch(imageData);
      const blob = await response.blob();

      // Create form data
      const formData = new FormData();
      formData.append('image', blob, 'captured_card.png');

      // Call the scan API
      const apiResponse = await fetch('/api/scan-card', {
        method: 'POST',
        body: formData,
      });

      if (!apiResponse.ok) {
        throw new Error('Failed to scan card');
      }

      const data = await apiResponse.json();
      setCardData(data);
    } catch (err) {
      console.error('Error scanning card:', err);
      setError('Failed to analyze card. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setIsAnalyzing(false);
    setCardData(null);
    setError(null);
  };

  const handleAddToCollection = () => {
    if (!cardData) return;
    // Navigate to save-to-collection page with card name as query param
    router.push(`/save-to-collection?card=${encodeURIComponent(cardData.name)}`);
  };

  const handleAddToWishlist = async () => {
    if (!cardData) return;

    try {
      const response = await fetch('/api/wishlist/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pokemon: cardData.name }),
      });

      if (!response.ok) {
        throw new Error('Failed to add to wishlist');
      }

      const result = await response.json();
      alert(`${cardData.name} added to wishlist!`);
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      alert('Failed to add to wishlist. Please try again.');
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden">
      <StatusBar />
      <Header />

      <main className="pt-[91px] px-1.5 pb-24">
        {/* Camera/Preview Container */}
        <div className="w-full h-[586px] bg-white rounded-3xl outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden relative">
          {!capturedImage ? (
            <CameraView onCapture={handleCapture} />
          ) : (
            <CardPreview
              imageData={capturedImage}
              onRetake={handleRetake}
              isAnalyzing={isAnalyzing}
              cardData={cardData}
              onAddToCollection={handleAddToCollection}
              onAddToWishlist={handleAddToWishlist}
            />
          )}
        </div>

        {/* Status Text */}
        <div className="mt-4 text-center">
          <div className="text-black text-xs font-normal font-[var(--font-nunito)]">
            {!capturedImage ? "Position card in frame" : isAnalyzing ? "Analyzing card..." : error ? error : "Scanning collectible"}
          </div>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}
