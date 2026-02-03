import CreateTweet from "@/components/forms/CreateTweet";
import TweetCard from "@/components/cards/TweetCard";
import { fetchTweets } from "@/lib/actions/tweet.actions";
import { fetchUser } from "@/lib/actions/user.actions";
import { currentUser } from "@clerk/nextjs/server";

export default async function Home() {
    const tweets = await fetchTweets();
    const user = await currentUser();

    // Guard clause: if no user, don't try to fetch mongoUser
    if (!user) return null; 

    const mongoUser = await fetchUser(user.id);
  
    // Another guard: make sure mongoUser exists in DB
    if (!mongoUser) return null;



  return (
    <section>
      <div className="sticky top-0 bg-black/80 backdrop-blur-md z-10 p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold">Home</h1>
      </div>
      
      <CreateTweet />
      
      <div className="flex flex-col">
        {tweets.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">No tweets yet. Be the first to post!</p>
        ) : (
          tweets.map((tweet: any) => (
            <TweetCard
          key={tweet._id}
          id={tweet._id}
          content={tweet.content}
          author={tweet.author} // This is the person who wrote the tweet
          createdAt={tweet.createdAt}
          likes={tweet.likes}
          replyCount={tweet.replies?.length || 0}
          currentUserMongoId={mongoUser._id.toString()}
          currentUserClerkId={user.id}    // YOUR Clerk ID
          currentUserImage={mongoUser.image} // YOUR Image from DB
          path = "/"
        />
          ))
        )}
      </div>
    </section>
  );
}