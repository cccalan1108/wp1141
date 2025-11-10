import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NewPostForm } from "./_components/NewPostForm";
import { LikeButton } from "./_components/LikeButton";
import { LogoutButton } from "./_components/LogoutButton";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const me = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, userId: true, name: true, image: true, bio: true },
  });

  if (!me?.userId) redirect("/setup");

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { userId: true, name: true, image: true } },
      likes: { where: { userId: me.id }, select: { id: true } },
      _count: { select: { likes: true, reposts: true, replies: true } },
    },
    take: 50,
  });

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl flex">
        {/*Sidebar*/}
        <aside className="hidden md:flex md:flex-col md:w-64 px-6 py-6 gap-6 border-r border-white/5 sticky top-0 h-screen">
          <div className="text-3xl font-semibold tracking-tight">
            X<span className="text-sky-400">Clone</span>
          </div>

          <nav className="space-y-2 text-lg">
            <a
              href="/"
              className="flex items-center gap-3 px-3 py-2 rounded-full bg-white/5 font-semibold"
            >
              <span>🏡</span>
              <span>Home</span>
            </a>
            <a
              href={`/${me.userId}`}
              className="flex items-center gap-3 px-3 py-2 rounded-full hover:bg-white/5 transition"
            >
              <span>👤</span>
              <span>Profile</span>
            </a>
          </nav>

          <div className="mt-auto flex items-center gap-3 p-3 rounded-2xl bg-white/5">
            <img
              src={me.image ?? "/default-avatar.png"}
              className="w-10 h-10 rounded-full bg-neutral-800 object-cover"
              alt={me.userId ?? undefined}
            />
            <div className="flex-1">
              <div className="text-sm font-semibold truncate">
                {me.name ?? me.userId}
              </div>
              <div className="text-xs text-neutral-400 truncate">
                @{me.userId}
              </div>
            </div>
            <LogoutButton />
          </div>
        </aside>

        {/* Feed */}
        <section className="flex-1 min-h-screen border-x border-white/5">
          <header className="px-4 py-3 text-xl font-semibold border-b border-white/5 backdrop-blur bg-black/40 sticky top-0 z-10">
            Home
          </header>

          <div className="px-4 py-3 border-b border-white/5">
            <NewPostForm />
          </div>

          <div>
            {posts.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-neutral-500">
                還沒有任何貼文
              </div>
            )}

            {posts.map((post) => (
              <article
                key={post.id}
                className="px-4 py-3 border-b border-white/5 text-[15px] hover:bg-white/[0.02] transition"
              >
                <div className="flex gap-3">
                  <a href={`/${post.author.userId}`}>
                    <img
                      src={post.author.image ?? "/default-avatar.png"}
                      className="w-10 h-10 rounded-full bg-neutral-800 object-cover"
                      alt={post.author.userId ?? undefined}
                    />
                  </a>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-[13px]">
                      <span className="font-semibold">
                        {post.author.name ?? post.author.userId}
                      </span>
                      <span className="text-neutral-500">
                        @{post.author.userId}
                      </span>
                      <span className="text-neutral-500 text-[11px]">
                        · {new Date(post.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-1 whitespace-pre-wrap leading-snug">
                      {post.content}
                    </p>

                    {/* icon */}
                    <div className="mt-2 flex gap-8 items-center text-sm text-neutral-500">
                      <span className="flex items-center gap-1 text-lg">
                        <span>🗯️</span>
                        <span className="text-xs">{post._count.replies}</span>
                      </span>
                      <span className="flex items-center gap-1 text-lg">
                        <span>🔁</span>
                        <span className="text-xs">{post._count.reposts}</span>
                      </span>
                      <div className="text-lg">
                        <LikeButton
                          postId={post.id}
                          initialCount={post._count.likes}
                          initialLiked={post.likes.length > 0}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/*  */}
      </div>
    </main>
  );
}
