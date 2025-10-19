"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

interface GreetingCardProps {
  isModalOpen?: boolean;
}

export default function GreetingCard({ isModalOpen = false }: GreetingCardProps) {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleAvatarClick = async () => {
    if (isPlaying || isLoading) return;

    setIsLoading(true);

    try {
      const response = await fetch('/api/greeting-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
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

        audio.onplay = () => setIsPlaying(true);
        audio.onended = () => {
          setIsPlaying(false);
          URL.revokeObjectURL(audioUrl);
        };
        audio.onerror = () => {
          setIsPlaying(false);
          setIsLoading(false);
          console.error('Error playing audio');
        };

        await audio.play();
      }
    } catch (error) {
      console.error('Error fetching greeting audio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`self-stretch h-32 px-3.5 pt-3.5 pb-[0.85px] bg-white rounded-2xl outline outline-[0.85px] outline-offset-[-0.85px] outline-gray-200 inline-flex flex-col justify-start items-start gap-[3.42px] relative transition-opacity ${isModalOpen ? 'opacity-20' : ''}`}>
      <button
        onClick={handleAvatarClick}
        disabled={isPlaying || isLoading}
        className={`w-24 h-24 right-3.5 top-1/2 -translate-y-1/2 absolute bg-white rounded-full outline outline-1 outline-offset-[-1px] outline-gray-200 overflow-hidden cursor-pointer hover:scale-105 active:scale-95 transition-transform ${
          isPlaying ? 'ring-2 ring-sky-400 animate-pulse' : ''
        } ${isLoading ? 'opacity-50' : ''}`}
      >
        <img className="w-20 h-24 left-[8px] top-[6px] absolute" src="/avatar1.png" alt="Avatar" />
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </button>

      <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
        <div className="self-stretch h-4 relative">
          <div className="left-0 top-[-0.43px] absolute justify-start text-gray-500 text-base font-bold font-[var(--font-nunito)]">Hi Vera!</div>
        </div>
        <div className="self-stretch h-5 relative">
          <div className="w-44 left-[0.48px] top-[-0.60px] absolute justify-start text-gray-900 text-base font-bold font-[var(--font-nunito)]">Let&apos;s get collllecting.</div>
        </div>
      </div>
      <div className="flex flex-col justify-start items-start gap-2">
        <div className="flex flex-col justify-start items-start gap-3">
          <div className="inline-flex justify-start items-center gap-2">
            <div className="justify-start text-black text-xs font-normal font-[var(--font-nunito)]">I&apos;m always here to help, just find me here!</div>
          </div>
        </div>
        <div className="inline-flex justify-start items-center gap-2">
          <button className="pl-3 pr-2 py-1 bg-sky-500 rounded-xl flex justify-center items-center gap-2.5 overflow-hidden">
            <div className="justify-start text-white text-xs font-bold font-[var(--font-nunito)]">Learn more</div>
          </button>
          <button
            onClick={() => router.push('/change-avatar')}
            className="px-3 py-1 bg-white rounded-xl outline outline-1 outline-offset-[-1px] outline-sky-500 flex justify-center items-center gap-2.5 overflow-hidden"
          >
            <div className="justify-start text-sky-500 text-xs font-bold font-[var(--font-nunito)]">Change avatar</div>
          </button>
        </div>
      </div>
    </div>
  );
}
