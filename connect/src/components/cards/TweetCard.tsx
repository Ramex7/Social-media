'use client'

// src/components/cards/TweetCard.tsx
import Link from "next/link";
import { useState } from "react";
import { MessageCircle, Heart, Repeat2, Share, MoreHorizontal } from "lucide-react";
import LikeButton from "../shared/LikeButton";
import ReplyModal from "../forms/ReplyModal";
import EditTweet from "../forms/EditTweets";

// Inside the return, replace the static Heart icon:
interface Props {
  id: string;
  content: string;
  author: {
    name: string;
    username: string;
    image: string;
    clerkId: string;
  };
  createdAt: string;
  likes: string[];
  currentUserMongoId: string;
  currentUserClerkId: string; // Add this
  currentUserImage: string;   // Add this
  replyCount: number;
  path?: string;
}

export default function TweetCard({ 
  id, content, author, createdAt, likes, 
  currentUserMongoId, currentUserClerkId, currentUserImage, replyCount, path = "/"}: Props) {
    
    const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="flex flex-col border-b border-gray-800 p-4 hover:bg-white/5 transition-colors cursor-pointer">
      <div className="flex gap-3">
        <Link href={`/profile/${author.clerkId}`}>
          <img src={author.image} alt="user" className="h-10 w-10 rounded-full object-cover" />
        </Link>
        
        <div className="flex flex-col w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="font-bold hover:underline">{author.name}</span>
              <span className="text-gray-500 text-sm">@{author.username}</span>
            </div>
            {currentUserClerkId === author.clerkId && !isEditing && (
                <span onClick={() => setIsEditing(true)}>
                   <MoreHorizontal className="text-gray-500 w-5 h-5 cursor-pointer hover:text-blue-500" />
                </span>
                )}

                {isEditing &&
                <EditTweet 
                    tweetId={id}
                    content={content}
                    authorClerkId={currentUserClerkId}
                    path="/"
                    onClose={() => setIsEditing(false)}
                />
                }
          </div>
          
          <Link href={`/tweet/${id}`}>
            <p className="mt-1 text-[15px] leading-normal cursor-pointer hover:bg-white/[0.02]">
            {content}
            </p>
         </Link>
          
          <div className="flex justify-between mt-3 text-gray-500 max-w-md">
            <div className="flex items-center gap-2 hover:text-blue-500 group">
              <div className="flex p-2 group-hover:bg-blue-500/10 rounded-full">
                <ReplyModal 
                    tweetId={id}
                    tweetAuthor={author.username}
                    tweetAuthorImage={author.image}
                    tweetContent={content}
                    currentUserImage={currentUserImage} // Use the prop passed from page.tsx
                    currentUserId={currentUserClerkId}   // Use the prop passed from page.tsx
                    path="/"
                />
                {replyCount > 0 && (
                    <span className="text-xs mt-2 text-gray-500 group-hover:text-blue-500">
                        {replyCount}
                    </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 hover:text-green-500 group">
              <div className="p-2 group-hover:bg-green-500/10 rounded-full"><Repeat2 size={18} /></div>
            </div>
            <div className="flex items-center gap-2 hover:text-pink-500 group">
              <div className="p-2 group-hover:bg-pink-500/10 rounded-full">
                <LikeButton 
                    tweetId={id}
                    userId={currentUserMongoId}
                    likes={likes}
                    path="/" 
                />
              </div>
            </div>
            <div className="flex items-center gap-2 hover:text-blue-500 group">
              <div className="p-2 group-hover:bg-blue-500/10 rounded-full"><Share size={18} /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}