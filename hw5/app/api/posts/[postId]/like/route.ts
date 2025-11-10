import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/getSession";
import { prisma } from "@/lib/prisma";

type RouteParams = {
  params: Promise<{ postId: string }>;
};

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { postId } = await params;

    const session = await getSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const me = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!me) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existing = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId: me.id,
          postId,
        },
      },
    });

    if (existing) {
      await prisma.like.delete({
        where: { userId_postId: { userId: me.id, postId } },
      });
    } else {
      await prisma.like.create({
        data: { userId: me.id, postId },
      });
    }

    const count = await prisma.like.count({ where: { postId } });

    return NextResponse.json({ liked: !existing, count });
  } catch (error) {
    console.error("Error in POST /api/posts/[postId]/like:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}