// src/components/layout/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Bell, Mail, User, Settings, PenSquare } from "lucide-react";
import { UserButton, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

const sidebarLinks = [
  {
    icon: Home,
    route: "/",
    label: "Home",
  },
  {
    icon: Search,
    route: "/explore",
    label: "Explore",
  },
  {
    icon: Bell,
    route: "/notifications",
    label: "Notifications",
  },
  {
    icon: Mail,
    route: "/messages",
    label: "Messages",
  },
  {
    icon: User,
    route: "/profile",
    label: "Profile",
  },
  {
    icon: Settings,
    route: "/settings",
    label: "Settings",
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <section className="custom-scrollbar flex flex-col justify-between h-screen overflow-y-auto pb-6 pt-2 px-2 xl:px-4">
      <div className="flex flex-col gap-2">
        {/* Logo Area */}
        <Link
        href={"/"}
        className="mb-4 flex items-center justify-center xl:justify-start hover:bg-gray-900 rounded-full w-fit p-3 transition-all">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 fill-white">
            <g><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></g>
          </svg>
        </Link>

        {/* Navigation Links */}
        {sidebarLinks.map((link) => {
          const isActive = (pathname.includes(link.route) && link.route.length > 1) || pathname === link.route;

          return (
            <Link
              href={link.route === "/profile" ? `/profile/${user?.id}` : link.route}
              key={link.label}
              className={cn(
                "flex items-center justify-center xl:justify-start gap-4 p-3 rounded-full hover:bg-gray-900 transition-all cursor-pointer",
                isActive && "font-bold"
              )}
            >
              <link.icon className={cn("w-7 h-7", isActive ? "stroke-[3px]" : "stroke-2")} />
              <p className="hidden xl:block text-xl">{link.label}</p>
            </Link>
          );
        })}

        {/* Post Button */}
        <button className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 mt-4 w-full xl:w-[90%] font-bold shadow-lg transition-all flex items-center justify-center">
            <p className="hidden xl:block text-lg">Post</p>
            <PenSquare className="block xl:hidden w-6 h-6" />
        </button>
      </div>

      {/* User Profile Button (Bottom) */}
      <div className="mt-auto flex items-center justify-center xl:justify-start gap-2 p-3 rounded-full hover:bg-gray-900 transition-all cursor-pointer mb-2">
        <UserButton afterSignOutUrl="/sign-in" />
        <div className="hidden xl:flex flex-col ml-2">
            <p className="text-sm font-bold text-white">{user?.fullName}</p>
            <p className="text-xs text-gray-500">@{user?.username || "user"}</p>
        </div>
      </div>
    </section>
  );
}