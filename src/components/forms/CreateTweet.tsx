// src/components/forms/CreateTweet.tsx
"use client";

import { useUser } from "@clerk/nextjs";
import { Image as ImageIcon, Smile, Calendar, MapPin } from "lucide-react";
import { useState } from "react";
import { createTweet } from "@/lib/actions/tweet.actions";
import { usePathname } from "next/navigation";

export default function CreateTweet() {
  const { user } = useUser();
  const pathname = usePathname();
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!user) return null;

  const handlePost = async () => {
    setIsLoading(true);
    try {
      await createTweet({
        text,
        authorClerkId: user.id,
        path: pathname,
      });
      setText(""); // Clear input on success
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 border-b border-gray-800 flex gap-4">
      <img 
        src={user.imageUrl} 
        alt="profile" 
        className="h-11 w-11 rounded-full object-cover"
      />
      <div className="flex flex-col w-full">
        <textarea
          placeholder="What is happening?!"
          className="w-full bg-transparent text-xl outline-none resize-none placeholder-gray-500 min-h-[50px] mt-2"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isLoading}
        />
        
        <div className="flex items-center justify-between pt-4 border-t border-gray-800 mt-4">
          <div className="flex gap-2 text-blue-500">
             {/* Icons stay same */}
            <ImageIcon className="w-5 h-5 cursor-pointer hover:bg-blue-500/10 rounded-full" />
            <Smile className="w-5 h-5 cursor-pointer hover:bg-blue-500/10 rounded-full" />
          </div>
          
          <button 
            onClick={handlePost}
            disabled={!text.trim() || isLoading}
            className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-bold px-4 py-1.5 rounded-full transition-all"
          >
            {isLoading ? "Posting..." : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}