// src/models/Tweet.ts
import mongoose, { Schema, model, models } from "mongoose";

const TweetSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    image: { type: String },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    reposts: [{ type: Schema.Types.ObjectId, ref: "User" }],
    parentTweet: { type: Schema.Types.ObjectId, ref: "Tweet" },
    replies: [{ type: Schema.Types.ObjectId, ref: "Tweet" }],
  },
  { timestamps: true }
);

const Tweet = models.Tweet || mongoose.model("Tweet", TweetSchema);

export default Tweet;