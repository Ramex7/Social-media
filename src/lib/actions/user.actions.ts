// src/lib/actions/user.actions.ts
"use server";

import { connectToDatabase } from "../db";
import User from "@/models/user";
import Tweet from "@/models/Tweet";
import { revalidatePath } from "next/cache";

export async function fetchUser(clerkId: string) {
  try {
    await connectToDatabase();

    return await User.findOne({ clerkId: clerkId });
  } catch (error: any) {
    throw new Error(`Failed to fetch user: ${error.message}`);
  }
}

export async function fetchUserPosts(clerkId: string) {
  try {
    await connectToDatabase();

    const user = await User.findOne({ clerkId });
    
    const tweets = await Tweet.find({ author: user._id })
      .sort({ createdAt: -1 })
      .populate({ path: "author", model: User })
      .lean();

    return JSON.parse(JSON.stringify(tweets));
  } catch (error: any) {
    throw new Error(`Failed to fetch user posts: ${error.message}`);
  }
}

// ... existing fetch functions

export async function updateUser({
  clerkId,
  name,
  bio,
  path,
}: {
  clerkId: string;
  name: string;
  bio: string;
  path: string;
}) {
  try {
    await connectToDatabase();

    await User.findOneAndUpdate(
      { clerkId },
      { name, bio },
      { upsert: true }
    );

    revalidatePath(path);
  } catch (error: any) {
    throw new Error(`Failed to update user: ${error.message}`);
  }
}

//search users

export async function fetchUsers({ userId, searchString = "", pageNumber = 1, pageSize = 20 }: {
  userId: string;
  searchString?: string;
  pageNumber?: number;
  pageSize?: number;
}) {
  try {
    await connectToDatabase();

    // Query for users, excluding the current logged-in user
    const query = { clerkId: { $ne: userId } };

    if (searchString.trim() !== "") {
      const regex = new RegExp(searchString, "i");
      // @ts-ignore
      query.$or = [{ username: { $regex: regex } }, { name: { $regex: regex } }];
    }

    const users = await User.find(query)
      .sort({ createdAt: "desc" })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    return JSON.parse(JSON.stringify(users));
  } catch (error: any) {
    throw new Error(`Failed to fetch users: ${error.message}`);
  }
}

//follow logic
export async function toggleFollow({
  followerId, // My MongoDB _id
  followingId, // The person I want to follow MongoDB _id
  path
}: {
  followerId: string;
  followingId: string;
  path: string;
}) {
  try {
    await connectToDatabase();

    const me = await User.findById(followerId);
    const isFollowing = me.following.includes(followingId);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(followerId, { $pull: { following: followingId } });
      await User.findByIdAndUpdate(followingId, { $pull: { followers: followerId } });
    } else {
      // Follow
      await User.findByIdAndUpdate(followerId, { $push: { following: followingId } });
      await User.findByIdAndUpdate(followingId, { $push: { followers: followerId } });
    }

    revalidatePath(path);
  } catch (error: any) {
    throw new Error(`Failed to toggle follow: ${error.message}`);
  }
}