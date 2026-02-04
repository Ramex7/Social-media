// src/components/forms/EditProfile.tsx
"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { updateUser } from "@/lib/actions/user.actions";

interface Props {
  user: {
    clerkId: string;
    name: string;
    bio?: string;
  };
}

export default function EditProfile({ user }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name,
    bio: user.bio || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateUser({
        clerkId: user.clerkId,
        name: formData.name,
        bio: formData.bio,
        path: `/profile/${user.clerkId}`,
      });
      setIsOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="border border-gray-600 px-4 py-1.5 rounded-full font-bold hover:bg-white/10 transition-all"
      >
        Edit profile
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-blue-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black w-full max-w-lg rounded-2xl border border-gray-800 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-6">
                <button onClick={() => setIsOpen(false)} className="hover:bg-gray-900 p-2 rounded-full">
                  <X size={20} />
                </button>
                <h2 className="text-xl font-bold">Edit profile</h2>
              </div>
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-white text-black px-4 py-1.5 rounded-full font-bold hover:bg-white/90 disabled:opacity-50"
              >
                Save
              </button>
            </div>

            {/* Form Fields */}
            <form className="p-4 flex flex-col gap-6">
              <div className="border border-gray-800 rounded p-2 focus-within:ring-1 focus-within:ring-blue-500">
                <label className="text-xs text-gray-500 block">Name</label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="bg-transparent outline-none w-full text-white mt-1"
                />
              </div>

              <div className="border border-gray-800 rounded p-2 focus-within:ring-1 focus-within:ring-blue-500">
                <label className="text-xs text-gray-500 block">Bio</label>
                <textarea 
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  className="bg-transparent outline-none w-full text-white mt-1 resize-none"
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}