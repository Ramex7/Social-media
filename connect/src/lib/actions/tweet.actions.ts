// src/lib/actions/tweet.actions.ts
"use server";

import { connectToDatabase } from "../db";
import Tweet from "@/models/Tweet";
import User from "@/models/user";
import { revalidatePath } from "next/cache";

interface CreateTweetParams {
  text: string;
  authorClerkId: string;
  path: string;
}

export async function createTweet({ text, authorClerkId, path }: CreateTweetParams) {
  try {
    await connectToDatabase();

    // 1. Find the MongoDB user ID using the Clerk ID
    const user = await User.findOne({ clerkId: authorClerkId });

    if (!user) {
      throw new Error("User not found in database");
    }

    // 2. Create the tweet
    await Tweet.create({
      content: text,
      author: user._id,
    });

    // 3. Clear the cache for the home page so the new tweet appears
    revalidatePath(path);
  } catch (error: any) {
    throw new Error(`Failed to create tweet: ${error.message}`);
  }
}

// fetching tweets

export async function fetchTweets() {
  try {
    await connectToDatabase();

    const tweets = await Tweet.find({ parentTweet: null }) 
      .sort({ createdAt: -1 })
      .populate({
        path: "author",
        model: User,
      })
      .populate({
        path: "replies", // Add this to get the reply IDs
        model: Tweet,
      })
      .lean();

    return JSON.parse(JSON.stringify(tweets));
  } catch (error: any) {
    console.error("Error fetching tweets:", error);
    return [];
  }
}

export async function fetchTweetById(tweetId: string) {
  try {
    await connectToDatabase();

    const tweet = await Tweet.findById(tweetId)
      .populate({ path: "author", model: User })
      .populate({ path: "likes", model: User })
      .populate({ path: "replies", model: Tweet }) // Add this
      .populate({
        path: "parentTweet",
        model: Tweet,
        populate: { path: "author", model: User } // Populates author of the parent too
      })
      .lean();

    const replies = await Tweet.find({ parentTweet: tweetId })
      .sort({ createdAt: -1 })
      .populate({ path: "author", model: User })
      .populate({ path: "replies", model: Tweet }) // Add this so replies show their own reply counts
      .lean();

    return {
      tweet: JSON.parse(JSON.stringify(tweet)),
      replies: JSON.parse(JSON.stringify(replies)),
    };
  } catch (error: any) {
    throw new Error(`Error fetching tweet details: ${error.message}`);
  }
}

//featch tweets and replies speratly for profile page
// 1. Fetch ONLY main tweets (where parentTweet is null)
export async function fetchUserTweets(userId: string) {
  try {
    await connectToDatabase();
    return await Tweet.find({ author: userId, parentTweet: null })
      .sort({ createdAt: -1 })
      .populate({ path: "author", model: User })
      .populate({ path: "replies", model: Tweet })
      .lean();
  } catch (error: any) {
    console.error("Error fetching user tweets:", error);
    return [];
  }
}

// 2. Fetch ONLY replies (where parentTweet is NOT null)
export async function fetchUserReplies(userId: string) {
  try {
    await connectToDatabase();
    return await Tweet.find({ author: userId, parentTweet: { $ne: null } })
      .sort({ createdAt: -1 })
      .populate({ path: "author", model: User })
      .populate({ path: "replies", model: Tweet })
      .lean();
  } catch (error: any) {
    console.error("Error fetching user replies:", error);
    return [];
  }
}

// 3. Fetch Liked Tweets
export async function fetchUserLikes(userId: string) {
  try {
    await connectToDatabase();
    // We find tweets where the user's ID exists in the 'likes' array
    return await Tweet.find({ likes: userId })
      .sort({ createdAt: -1 })
      .populate({ path: "author", model: User })
      .populate({ path: "replies", model: Tweet })
      .lean();
  } catch (error: any) {
    console.error("Error fetching user likes:", error);
    return [];
  }
}

export async function toggleLike({
  tweetId,
  userId,
  path,
}: {
  tweetId: string;
  userId: string; // This should be the MongoDB _id
  path: string;
}) {
  try {
    await connectToDatabase();

    const tweet = await Tweet.findById(tweetId);
    if (!tweet) throw new Error("Tweet not found");

    const hasLiked = tweet.likes.includes(userId);

    if (hasLiked) {
      // Unlike: Remove user ID from likes array
      await Tweet.findByIdAndUpdate(tweetId, {
        $pull: { likes: userId },
      });
    } else {
      // Like: Add user ID to likes array
      await Tweet.findByIdAndUpdate(tweetId, {
        $push: { likes: userId },
      });
    }

    revalidatePath(path);
  } catch (error: any) {
    throw new Error(`Failed to toggle like: ${error.message}`);
  }
}

//replies

export async function createReply({
  text,
  authorClerkId,
  parentTweetId,
  path,
}: {
  text: string;
  authorClerkId: string;
  parentTweetId: string;
  path: string;
}) {
  try {
    await connectToDatabase();

    const user = await User.findOne({ clerkId: authorClerkId });
    if (!user) throw new Error("User not found");

    // 1. Create the reply tweet
    const replyTweet = await Tweet.create({
      content: text,
      author: user._id,
      parentTweet: parentTweetId,
    });

    // 2. Update the parent tweet's replies array
    await Tweet.findByIdAndUpdate(parentTweetId, {
      $push: { replies: replyTweet._id },
    });

    revalidatePath(path);
  } catch (error: any) {
    throw new Error(`Failed to create reply: ${error.message}`);
  }
}

//edit tweets

export async function updateTweet({
  tweetId,
  content,
  path,
  authorClerkId,
}: {
  tweetId: string;
  content: string;
  path: string;
  authorClerkId: string;
}) {
  try {
    await connectToDatabase();

    // Find the tweet and populate author to check identity
    const tweet = await Tweet.findById(tweetId).populate("author");
    if (!tweet) throw new Error("Tweet not found");

    // Security check: Ensure the clerkId matches the author
    if (tweet.author.clerkId !== authorClerkId) {
      throw new Error("Unauthorized: You can only edit your own posts");
    }

    tweet.content = content;
    await tweet.save();

    revalidatePath(path);
  } catch (error: any) {
    throw new Error(`Failed to update tweet: ${error.message}`);
  }
}
