"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { toggleLike } from "@/lib/actions/tweet.actions";
import { cn } from "@/lib/utils";

interface Props {
  tweetId: string;
  userId: string;
  likes: string[];
  path: string;
}

export default function LikeButton({ tweetId, userId, likes, path }: Props) {
  const [isLiked, setIsLiked] = useState(likes.includes(userId));
  const [likeCount, setLikeCount] = useState(likes.length);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent clicking the tweet card
    
    // Optimistic UI update
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);

    try {
      await toggleLike({ tweetId, userId, path });
    } catch (error) {
      // Rollback if server fails
      setIsLiked(isLiked);
      setLikeCount(likes.length);
    }
  };

  return (
    <div 
      onClick={handleLike}
      className={cn(
        "flex items-center gap-2 cursor-pointer group transition-colors",
        isLiked ? "text-pink-500" : "text-gray-500 hover:text-pink-500"
      )}
    >
      <div className={cn(
        "p-2 rounded-full group-hover:bg-pink-500/10",
        isLiked && "text-pink-500"
      )}>
        <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
      </div>
      <span className="text-xs">{likeCount > 0 && likeCount}</span>
    </div>
  );
}