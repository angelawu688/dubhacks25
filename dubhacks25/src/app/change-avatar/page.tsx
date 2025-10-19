"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBar from "@/components/StatusBar";
import BottomNavigation from "@/components/BottomNavigation";

export default function ChangeAvatarPage() {
  const router = useRouter();
  const [selectedAvatar, setSelectedAvatar] = useState("Ash Ketchum");

  const avatars = [
    {
      id: "ash-ketchum",
      name: "Ash Ketchum",
      category: "Pokémon",
      image: "/avatar-full.png",
    },
    {
      id: "lebron-james",
      name: "Lebron James",
      category: "National Basketball Association",
      image: "lebron-full.png",
    },
    {
      id: "team-rocket",
      name: "Team Rocket",
      category: "Pokémon",
      image: "rocket-full.png",
    },
  ];

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden">
      <StatusBar />

      {/* Header with Back Button */}
      <div className="w-full h-12 fixed top-[44px] left-0 right-0 bg-white z-40 flex items-center px-5 max-w-md mx-auto">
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
        <div className="flex-1 text-center text-black text-base font-bold font-[var(--font-nunito)]">
          Change Avatar
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-[91px] px-5 pb-24">
        <div className="inline-flex flex-col justify-start items-start gap-3 w-full">
          <div className="self-stretch h-14 px-6 bg-white inline-flex justify-between items-center">
            <div className="w-28 h-6 inline-flex flex-col justify-start items-start gap-1">
              <div className="self-stretch h-7 relative">
                <div className="left-0 top-0 absolute justify-start text-gray-900 text-base font-bold font-[var(--font-nunito)]">My avatars</div>
              </div>
            </div>
          </div>

          <div className="self-stretch px-5 py-6 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-gray-200 inline-flex justify-start items-center gap-2.5 overflow-hidden">
            <div className="w-full inline-flex flex-col justify-start items-start gap-3">
              {avatars.map((avatar, index) => {
                const isSelected = selectedAvatar === avatar.name;
                return (
                  <div key={index} className="self-stretch inline-flex justify-start items-center gap-3">
                    <div className="w-full inline-flex flex-col justify-start items-start gap-1">
                      <button
                        onClick={() => setSelectedAvatar(avatar.name)}
                        className={`self-stretch h-44 relative rounded-2xl outline outline-1 outline-offset-[-1px] ${
                          isSelected ? 'outline-sky-400' : 'outline-gray-200'
                        } overflow-hidden cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]`}
                      >
                        <img
                          className="w-60 h-auto absolute left-1/2 -translate-x-1/2 top-0"
                          src={avatar.image}
                          alt={avatar.name}
                        />
                        <div className="w-full h-16 px-7 py-4 left-0 top-[121px] absolute inline-flex flex-col justify-start items-start gap-2.5">
                          <div className="w-full px-4 py-1.5 bg-white/90 rounded-bl-2xl rounded-br-2xl flex flex-col justify-start items-start gap-2.5">
                            <div className="w-full inline-flex justify-between items-end">
                              <div className="inline-flex flex-col justify-start items-start">
                                <div className="self-stretch justify-start text-black text-xs font-bold font-[var(--font-nunito)]">{avatar.name}</div>
                                <div className="self-stretch justify-start text-black text-xs font-normal font-[var(--font-nunito)]">{avatar.category}</div>
                              </div>
                              <div className={`justify-start text-green-700 text-xs font-bold font-[var(--font-nunito)] ${
                                isSelected ? '' : 'opacity-0'
                              }`}>
                                Selected!
                              </div>
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
