// src/components/layout/RightSidebar.tsx
import { Search } from "lucide-react";

export default function RightSidebar() {
  return (
    <section className="sticky top-0 h-screen overflow-y-auto flex flex-col gap-6 py-2 w-full">
      {/* Search Bar */}
      <div className="sticky top-0 bg-black z-20 pt-2 pb-2">
        <div className="relative flex items-center bg-gray-900 rounded-full px-4 py-3 group focus-within:bg-black focus-within:ring-1 focus-within:ring-blue-500 border border-transparent focus-within:border-blue-500">
            <Search className="w-5 h-5 text-gray-500 group-focus-within:text-blue-500 mr-3" />
            <input 
                type="text" 
                placeholder="Search" 
                className="bg-transparent outline-none text-white placeholder-gray-500 w-full"
            />
        </div>
      </div>

      {/* What's Happening (Trends) Box */}
      <div className="flex flex-col bg-gray-900 rounded-xl p-4 gap-4">
        <h3 className="text-xl font-bold text-white">What&apos;s happening</h3>
        {/* Placeholder Trend Item */}
        <div className="flex flex-col gap-1 cursor-pointer hover:bg-gray-800/50 p-2 -mx-2 rounded-lg transition-all">
            <p className="text-xs text-gray-500">Technology · Trending</p>
            <p className="font-bold text-white">#NextJS15</p>
            <p className="text-xs text-gray-500">24.5K posts</p>
        </div>
         <div className="flex flex-col gap-1 cursor-pointer hover:bg-gray-800/50 p-2 -mx-2 rounded-lg transition-all">
            <p className="text-xs text-gray-500">Sports · Trending</p>
            <p className="font-bold text-white">#WorldCup</p>
            <p className="text-xs text-gray-500">120K posts</p>
        </div>
      </div>

      {/* Who to Follow Box */}
      <div className="flex flex-col bg-gray-900 rounded-xl p-4 gap-4">
        <h3 className="text-xl font-bold text-white">Who to follow</h3>
        {/* We will populate this dynamically later */}
        <div className="text-gray-500 text-sm">Loading suggestions...</div>
      </div>
    </section>
  );
}