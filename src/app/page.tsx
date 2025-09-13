"use client";

import ChatPage from '@/components/chat-page';

export default function Home() {
  return (
    <div className="h-full max-h-screen p-6 flex justify-center">
      <div className="w-full lg:w-2/3 h-full min-h-0">
        <ChatPage />
      </div>
    </div>
  );
}
