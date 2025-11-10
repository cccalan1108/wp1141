import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),

  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.GITHUB_ID && process.env.GITHUB_SECRET
      ? [
          GitHubProvider({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
          }),
        ]
      : []),
  ],

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "database",
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      // Allow sign in
      return true;
    },
    async session({ session, user }) {
      // Add user id to session
      if (session.user) {
        session.user.id = user.id;
        session.user.userId = (user as any).userId;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Handle redirect after sign in
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
};

const handler = NextAuth(authOptions);

export async function GET(
  req: Request,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const params = await context.params;
  const nextauth = params.nextauth || [];
  
  // Create a compatible request object for NextAuth
  const url = new URL(req.url);
  const query: Record<string, string | string[]> = {};
  query.nextauth = nextauth;
  
  // Copy query parameters from URL
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  // NextAuth v4 expects query format (Pages Router), not params (App Router)
  return handler(req as any, {
    query,
  } as any);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const params = await context.params;
  const nextauth = params.nextauth || [];
  
  // Create a compatible request object for NextAuth
  const url = new URL(req.url);
  const query: Record<string, string | string[]> = {};
  query.nextauth = nextauth;
  
  // Copy query parameters from URL
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  // NextAuth v4 expects query format (Pages Router), not params (App Router)
  return handler(req as any, {
    query,
  } as any);
}
