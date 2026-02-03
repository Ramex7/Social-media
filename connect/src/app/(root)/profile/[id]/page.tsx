// src/app/(root)/profile/[id]/page.tsx
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CalendarDays } from "lucide-react";

// Imports from your specific action files
import { fetchUser } from "@/lib/actions/user.actions";
import { 
  fetchUserTweets, 
  fetchUserReplies, 
  fetchUserLikes 
} from "@/lib/actions/tweet.actions"; 

import TweetCard from "@/components/cards/TweetCard";
import EditProfile from "@/components/forms/EditProfile";
import FollowButton from "@/components/shared/FollowButton";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function ProfilePage({ params, searchParams }: Props) {
  // 1. Await Next.js 15 async parameters
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const id = resolvedParams.id;
  const currentTab = resolvedSearchParams.tab || "tweets";

  const user = await currentUser();
  if (!user) redirect("/sign-in");

  // 2. Fetch the user profile being viewed
  const profileUser = await fetchUser(id);
  if (!profileUser) redirect("/");

  // 3. Fetch the logged-in user (YOU) for interaction logic
  const mongoUser = await fetchUser(user.id);
  if (!mongoUser) return null;

  // 4. Initialize displayTweets
  let displayTweets: any[] = []; 

  try {
    let rawTweets: any[] = [];
    if (currentTab === "tweets") {
      rawTweets = await fetchUserTweets(profileUser._id);
    } else if (currentTab === "replies") {
      rawTweets = await fetchUserReplies(profileUser._id);
    } else if (currentTab === "likes") {
      rawTweets = await fetchUserLikes(profileUser._id);
    }

    // THE FIX: "Serialization Cleanse"
    // Converts Mongoose documents with hidden methods and buffers into plain JSON
    displayTweets = JSON.parse(JSON.stringify(rawTweets));

  } catch (error) {
    console.error("Error loading profile tab data:", error);
  }

  const isFollowing = mongoUser.following?.includes(profileUser._id.toString()) || false;

  return (
    <section className="min-h-screen border-r border-gray-800 pb-20 sm:pb-0">
      {/* Banner & Avatar Section */}
      <div className="relative">
        <div className="h-48 bg-gray-800 w-full" /> 
        <div className="absolute -bottom-5 left-4">
          <img 
            src={profileUser.image} 
            alt="profile" 
            className="w-20 h-20 rounded-full border-4 border-black object-cover bg-black"
          />
        </div>
        
        <div className="flex justify-end p-4">
          {user.id === profileUser.clerkId ? (
            <EditProfile 
              user={{
                clerkId: profileUser.clerkId,
                name: profileUser.name,
                bio: profileUser.bio
              }} 
            />
          ) : (
            <FollowButton 
                followerId={mongoUser._id.toString()}
                followingId={profileUser._id.toString()}
                isFollowing={isFollowing}
            />
          )}
        </div>
      </div>

      {/* User Info */}
      <div className="mt-12 px-4 flex flex-col gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">{profileUser.name}</h2>
          <p className="text-gray-500">@{profileUser.username}</p>
        </div>

        {profileUser.bio && <p className="text-[15px] text-white">{profileUser.bio}</p>}

        <div className="flex items-center gap-1 text-gray-500 text-[15px]">
          <CalendarDays size={18} />
          <span>Joined {new Date(profileUser.createdAt).toLocaleDateString()}</span>
        </div>

        <div className="flex gap-4 text-sm mt-1">
          <p>
            <span className="font-bold text-white">{profileUser.following?.length || 0}</span> 
            <span className="text-gray-500 ml-1">Following</span>
          </p>
          <p>
            <span className="font-bold text-white">{profileUser.followers?.length || 0}</span> 
            <span className="text-gray-500 ml-1">Followers</span>
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 mt-4 sticky top-0 bg-black/80 backdrop-blur-md z-10">
        <Link 
          href={`/profile/${id}?tab=tweets`}
          className={`flex-1 text-center p-4 hover:bg-white/5 transition font-bold ${
            currentTab === "tweets" ? "border-b-4 border-blue-500 text-white" : "text-gray-500"
          }`}
        >
          Tweets
        </Link>
        <Link 
          href={`/profile/${id}?tab=replies`}
          className={`flex-1 text-center p-4 hover:bg-white/5 transition font-bold ${
            currentTab === "replies" ? "border-b-4 border-blue-500 text-white" : "text-gray-500"
          }`}
        >
          Replies
        </Link>
        <Link 
          href={`/profile/${id}?tab=likes`}
          className={`flex-1 text-center p-4 hover:bg-white/5 transition font-bold ${
            currentTab === "likes" ? "border-b-4 border-blue-500 text-white" : "text-gray-500"
          }`}
        >
          Likes
        </Link>
      </div>

      {/* Feed Content */}
      <div className="flex flex-col">
        {displayTweets && displayTweets.length > 0 ? (
          displayTweets.map((tweet: any) => {
            const currentPath = `/profile/${id}?tab=${currentTab}`;

            return (
              <TweetCard
                key={tweet._id}
                id={tweet._id}
                content={tweet.content}
                author={tweet.author}
                createdAt={tweet.createdAt}
                likes={tweet.likes}
                replyCount={tweet.replies?.length || 0}
                currentUserMongoId={mongoUser._id.toString()}
                currentUserClerkId={user.id}
                currentUserImage={mongoUser.image}
                path={currentPath}
              />
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <p className="text-gray-500 text-lg font-bold">No {currentTab} yet</p>
            <p className="text-gray-600 text-sm mt-1">
              {user.id === profileUser.clerkId 
                ? `You haven't ${currentTab === 'likes' ? 'liked' : 'posted'} anything yet.`
                : `This user hasn't ${currentTab === 'likes' ? 'liked' : 'posted'} anything yet.`
              }
            </p>
          </div>
        )}
      </div>
    </section>
  );
}