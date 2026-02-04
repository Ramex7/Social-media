"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { updateTweet } from "@/lib/actions/tweet.actions";

interface Props {
  tweetId: string;
  content: string;
  authorClerkId: string;
  path: string;
  onClose: () => void;
}

export default function EditTweet({ tweetId, content, authorClerkId, path, onClose }: Props) {
  const [editText, setEditText] = useState(content);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editText.trim() || editText === content) return onClose();

    setIsSubmitting(true);
    try {
      await updateTweet({
        tweetId,
        content: editText,
        path, // This triggers revalidatePath on the server
        authorClerkId,
      });
      onClose();
    } catch (err) {
      console.error("Update Error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-blue-900/20 backdrop-blur-sm z-[100] flex items-start justify-center pt-20 p-4">
      <div 
        className="bg-black w-full max-w-lg rounded-2xl border border-gray-800 flex flex-col p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <button onClick={onClose} className="p-2 hover:bg-gray-900 rounded-full transition">
            <X size={20} className="text-white" />
          </button>
          <h2 className="text-lg font-bold text-white">Edit Post</h2>
          <div className="w-8" /> {/* Spacer for centering */}
        </div>

        <textarea
          autoFocus
          className="w-full bg-transparent text-xl text-white outline-none resize-none min-h-[120px] placeholder:text-gray-600"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          placeholder="Edit your post..."
        />

        <div className="flex justify-end border-t border-gray-800 mt-4 pt-3">
          <button
            onClick={handleUpdate}
            disabled={isSubmitting || !editText.trim()}
            className="bg-blue-500 text-white px-5 py-2 rounded-full font-bold hover:bg-blue-600 disabled:opacity-50 transition-all"
          >
            {isSubmitting ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}