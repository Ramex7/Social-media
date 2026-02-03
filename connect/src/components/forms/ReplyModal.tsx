"use client";

import { useState } from "react";
import { X, MessageCircle } from "lucide-react";
import { createReply } from "@/lib/actions/tweet.actions";

interface Props {
  tweetId: string;
  tweetAuthor: string;      // The person you are replying to
  tweetAuthorImage: string; // The image of the person you reply to
  tweetContent: string;
  currentUserImage: string; // YOUR profile picture
  currentUserId: string;    // YOUR Clerk ID
  path: string;
}

export default function ReplyModal({ 
  tweetId, 
  tweetAuthor, 
  tweetAuthorImage,
  tweetContent, 
  currentUserImage, 
  currentUserId, 
  path 
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setIsSubmitting(true);
    
    try {
      await createReply({
        text: replyText,
        authorClerkId: currentUserId, // Ensuring YOUR ID goes to the DB
        parentTweetId: tweetId,
        path
      });
      setReplyText("");
      setIsOpen(false);
    } catch (err) {
      console.error("Reply Error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Reply Trigger Icon */}
      <div 
        onClick={(e) => { e.stopPropagation(); setIsOpen(true); }}
        className="flex items-center gap-2 hover:text-blue-500 group"
      >
        <div className="p-2 group-hover:bg-blue-500/10 rounded-full transition-colors">
          <MessageCircle size={18} />
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-blue-900/20 backdrop-blur-sm z-50 flex items-start justify-center pt-20 p-4">
          <div 
            className="bg-black w-full max-w-lg rounded-2xl border border-gray-800 flex flex-col p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
          >
            {/* Header */}
            <button onClick={() => setIsOpen(false)} className="w-fit hover:bg-gray-900 p-2 rounded-full mb-4 transition-colors">
              <X size={20} className="text-white" />
            </button>

            {/* Step 1: The Post You Are Replying To */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center">
                <img src={tweetAuthorImage} className="w-10 h-10 rounded-full object-cover" alt="author" />
                <div className="w-0.5 h-full bg-gray-800 my-1" />
              </div>
              <div className="flex flex-col pb-6">
                <p className="font-bold">@{tweetAuthor}</p>
                <p className="text-gray-300 text-[15px]">{tweetContent}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Replying to <span className="text-blue-500">@{tweetAuthor}</span>
                </p>
              </div>
            </div>

            {/* Step 2: YOUR Reply Section */}
            <div className="flex gap-3 mt-2">
              <img src={currentUserImage} className="w-10 h-10 rounded-full object-cover" alt="you" />
              <div className="flex flex-col w-full">
                <textarea 
                  autoFocus
                  placeholder="Post your reply"
                  className="bg-transparent outline-none w-full text-xl resize-none mt-1 placeholder:text-gray-600"
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
              </div>
            </div>
            
            {/* Footer / Submit */}
            <div className="flex justify-end border-t border-gray-800 mt-4 pt-3">
              <button 
                onClick={handleReply}
                disabled={!replyText.trim() || isSubmitting}
                className="bg-blue-500 text-white px-5 py-2 rounded-full font-bold hover:bg-blue-600 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? "Posting..." : "Reply"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}