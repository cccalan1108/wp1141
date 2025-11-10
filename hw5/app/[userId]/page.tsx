import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ userId: string }>;
};

export default async function ProfilePage({ params }: PageProps) {
  const { userId } = await params; 

  const user = await prisma.user.findUnique({
    where: { userId },
    include: {
      _count: {
        select: {
          posts: true,
          followers: true,
          following: true,
        },
      },
      posts: {
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });

  if (!user) notFound();

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-3xl min-h-screen border-x border-neutral-800">
        {/* Header */}
        <header className="px-4 py-3 border-b border-neutral-800">
          <h1 className="text-xl font-bold">
            {user.name ?? user.userId}
          </h1>
          <p className="text-sm text-neutral-500">@{user.userId}</p>
        </header>

        {/* Bio + stats */}
        <section className="px-4 py-3 border-b border-neutral-800 text-sm">
          {user.bio && <p className="mb-2">{user.bio}</p>}
          <p className="text-neutral-500">
            {user._count.posts} Posts · {user._count.followers} Followers ·{" "}
            {user._count.following} Following
          </p>
        </section>

        {/* Posts */}
        <section>
          {user.posts.map((post) => (
            <article
              key={post.id}
              className="px-4 py-3 border-b border-neutral-800 text-[15px]"
            >
              <p className="whitespace-pre-wrap">
                {post.content}
              </p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
