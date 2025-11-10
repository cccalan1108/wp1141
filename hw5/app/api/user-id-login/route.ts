import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId } = await req.json();
  
  if (!userId || typeof userId !== "string") {
    return NextResponse.json(
      { error: "UserID is required" },
      { status: 400 }
    );
  }

  const cleaned = userId.trim().toLowerCase().replace(/^@/, "");

  // Find user by userId
  const user = await prisma.user.findUnique({
    where: { userId: cleaned },
    include: {
      accounts: {
        select: { provider: true },
        take: 1,
      },
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "User not found" },
      { status: 404 }
    );
  }

  // Get the provider from the user's account
  const provider = user.accounts[0]?.provider;
  
  if (!provider) {
    return NextResponse.json(
      { error: "No provider found for this user" },
      { status: 400 }
    );
  }

  return NextResponse.json({ provider });
}
