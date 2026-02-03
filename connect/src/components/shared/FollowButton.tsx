"use client";

import { useState } from "react";
import { toggleFollow } from "@/lib/actions/user.actions";
import { usePathname } from "next/navigation";

interface Props {
  followerId: string;   // Logged in user's Mongo ID
  followingId: string;  // Target user's Mongo ID
  isFollowing: boolean;
}

export default function FollowButton({ followerId, followingId, isFollowing: initialFollowing }: Props) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const pathname = usePathname();

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Optimistic UI update
    setIsFollowing(!isFollowing);

    try {
      await toggleFollow({
        followerId,
        followingId,
        path: pathname,
      });
    } catch (error) {
      // Rollback if server fails
      setIsFollowing(isFollowing);
      console.error(error);
    }
  };

  return (
    <button
      onClick={handleFollow}
      className={`font-bold px-4 py-1.5 rounded-full text-sm transition-all ${
        isFollowing 
          ? "border border-gray-600 text-white hover:border-red-500 hover:text-red-500 hover:after:content-['Unfollow'] after:content-['Following']" 
          : "bg-white text-black hover:bg-white/90"
      }`}
    >
      {!isFollowing && "Follow"}
    </button>
  );
}