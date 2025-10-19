"use client";

import { useState } from "react";
import StatusBar from "@/components/StatusBar";
import Header from "@/components/Header";
import GreetingCard from "@/components/GreetingCard";
import WalletCard from "@/components/WalletCard";
import CollectionValueCard from "@/components/CollectionValueCard";
import RecentActivity from "@/components/RecentActivity";
import BottomNavigation from "@/components/BottomNavigation";

export default function Home() {
  const [showInfoModal, setShowInfoModal] = useState(false);

  return (
    <div className="min-h-screen w-full relative bg-white overflow-hidden">
      <StatusBar />
      <div className={showInfoModal ? 'opacity-20' : ''}>
        <Header />
      </div>

      <main className="pt-[113px] px-5 pb-24 flex flex-col gap-5">
        <GreetingCard isModalOpen={showInfoModal} />
        <WalletCard isModalOpen={showInfoModal} />
        <CollectionValueCard onModalChange={setShowInfoModal} />
        <RecentActivity isModalOpen={showInfoModal} />
      </main>

      <BottomNavigation />
    </div>
  );
}
