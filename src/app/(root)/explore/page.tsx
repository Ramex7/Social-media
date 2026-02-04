import { currentUser } from "@clerk/nextjs/server";
import { fetchUser, fetchUsers } from "@/lib/actions/user.actions";
import Link from "next/link";
import FollowButton from "@/components/shared/FollowButton";

export default async function ExplorePage() {
  const user = await currentUser();
  if (!user) return null;

  const mongoUser = await fetchUser(user.id);
  const users = await fetchUsers({ userId: user.id });

  return (
    <section>
      <div className="p-4 border-b border-gray-800 sticky top-0 bg-black/80 backdrop-blur-md z-10">
        <h1 className="text-xl font-bold">Explore</h1>
      </div>

      <div className="flex flex-col mt-4">
        {users.length === 0 ? (
          <p className="text-center text-gray-500">No users found.</p>
        ) : (
          users.map((person: any) => (
            <div key={person._id} className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
              <Link href={`/profile/${person.clerkId}`} className="flex gap-3">
                <img src={person.image} className="w-10 h-10 rounded-full object-cover" alt="user" />
                <div className="flex flex-col">
                  <p className="font-bold hover:underline">{person.name}</p>
                  <p className="text-gray-500 text-sm">@{person.username}</p>
                </div>
              </Link>
              
              <FollowButton 
                followerId={mongoUser._id.toString()}
                followingId={person._id.toString()}
                isFollowing={mongoUser.following.includes(person._id)}
                />
            </div>
          ))
        )}
      </div>
    </section>
  );
}