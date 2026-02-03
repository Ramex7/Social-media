// src/app/(root)/layout.tsx
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import RightSidebar from "@/components/layout/RightSidebar";
import BottomNav from "@/components/layout/BottomNav"; // We will create this next
import { connectToDatabase } from "@/lib/db";
import User from "@/models/user";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) redirect("/sign-in");

  try {
    await connectToDatabase();
    const existingUser = await User.findOne({ clerkId: userId });

    if (!existingUser) {
      await User.create({
        clerkId: userId,
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "New User",
        username: user.username || user.emailAddresses[0].emailAddress.split("@")[0],
        email: user.emailAddresses[0].emailAddress,
        image: user.imageUrl,
      });
    }
  } catch (error) {
    console.error("Database sync error:", error);
  }

  return (
    <div className="bg-black text-white min-h-screen">
      <div className="flex justify-center mx-auto max-w-[1300px]">
        
        {/* Left Sidebar: Hidden on mobile, slim on tablet, wide on XL */}
        <div className="hidden sm:flex flex-col sticky top-0 h-screen border-r border-gray-800 
                        w-[80px] xl:w-[275px]">
           <Sidebar />
        </div>

        {/* Main Feed: 100% width on mobile, max-600px on desktop */}
        <main className="flex-1 w-full max-w-[600px] min-h-screen border-r border-gray-800 pb-20 sm:pb-0">
          {children}
        </main>

        {/* Right Sidebar: Only visible on Large screens (>1024px) */}
        <div className="hidden lg:flex w-[350px] sticky top-0 h-screen pl-4">
           <RightSidebar />
        </div>
      </div>

      {/* Mobile Bottom Navigation: Only visible on screens < 640px */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50">
        <BottomNav userId={user.id} />
      </div>
    </div>
  );
}