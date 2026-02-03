"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Bell, User } from "lucide-react";

interface Props {
  userId: string;
}

export default function BottomNav({ userId }: Props) {
  const pathname = usePathname();

  const navLinks = [
    { icon: Home, href: "/", label: "Home" },
    { icon: Search, href: "/explore", label: "Explore" },
    { icon: Bell, href: "/notifications", label: "Notifications" },
    { 
      icon: User, 
      href: `/profile/${userId}`, // Dynamically use the User ID
      label: "Profile" 
    },
  ];

  return (
    <nav className="flex justify-around items-center bg-black border-t border-gray-800 h-16 px-4 shadow-[0_-2px_10px_rgba(0,0,0,0.5)]">
      {navLinks.map((link) => {
        // Check if the current path starts with the link href to keep profile active
        const isActive = pathname === link.href;
        
        return (
          <Link key={link.label} href={link.href} className="relative p-3">
            <link.icon 
              size={26} 
              className={isActive ? "text-white" : "text-gray-500"} 
              strokeWidth={isActive ? 2.5 : 2}
            />
            {isActive && (
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}