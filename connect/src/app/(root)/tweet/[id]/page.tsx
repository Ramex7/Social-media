// src/app/(root)/tweet/[id]/page.tsx
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { fetchTweetById } from "@/lib/actions/tweet.actions";
import { fetchUser } from "@/lib/actions/user.actions";
import TweetCard from "@/components/cards/TweetCard";

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  // 1. In Next.js 15, params MUST be awaited if treated as a Promise
  const { id } = await params;

  // 2. Fetch the Clerk user
  const user = await currentUser();
  
  // If no user is found, redirect to sign-in instead of returning null
  // This often clears up ClerkAPIResponseErrors
  if (!user) redirect("/sign-in");

  // 3. Get Mongo User
  const mongoUser = await fetchUser(user.id);
  if (!mongoUser) redirect("/"); // Redirect if user isn't in DB yet

  // 4. Fetch the specific tweet data
  const { tweet, replies } = await fetchTweetById(id);
  if (!tweet) redirect("/");

  return (
    <section className="relative min-h-screen border-r border-gray-800 pb-20 sm:pb-0">
      <div className="flex items-center gap-4 p-4 sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-gray-800">
        <h2 className="text-xl font-bold">Post</h2>
      </div>

      <TweetCard
        id={tweet._id}
        content={tweet.content}
        author={tweet.author}
        createdAt={tweet.createdAt}
        likes={tweet.likes}
        replyCount={tweet.replies?.length || 0}
        currentUserMongoId={mongoUser._id.toString()}
        currentUserClerkId={user.id}
        currentUserImage={mongoUser.image}
        path={`/tweet/${tweet._id}`}
      />

      <div className="mt-2 border-b border-gray-800 bg-gray-900/10">
         <p className="px-4 py-3 text-gray-500 text-sm">
           Replying to <span className="text-blue-500">@{tweet.author.username}</span>
         </p>
      </div>

      <div className="flex flex-col">
        {replies.map((reply: any) => (
          <TweetCard
            key={reply._id}
            id={reply._id}
            content={reply.content}
            author={reply.author}
            createdAt={reply.createdAt}
            likes={reply.likes}
            replyCount={reply.replies?.length || 0}
            currentUserMongoId={mongoUser._id.toString()}
            currentUserClerkId={user.id}
            currentUserImage={mongoUser.image}
            path={`/tweet/${tweet._id}`}
          />
        ))}
      </div>
    </section>
  );
}