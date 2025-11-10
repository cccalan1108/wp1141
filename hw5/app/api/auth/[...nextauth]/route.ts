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
  
  // Create query object with nextauth array - NextAuth expects this format
  const query: any = {
    nextauth: Array.isArray(nextauth) ? nextauth : [nextauth].filter(Boolean),
  };
  
  // Add URL search params
  const url = new URL(req.url);
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  // Create compatible req/res objects
  const compatibleReq: any = {
    ...req,
    query,
    url: req.url,
    headers: req.headers,
  };
  
  const compatibleRes: any = {
    status: (code: number) => ({
      json: (data: any) => 
        new Response(JSON.stringify(data), {
          status: code,
          headers: { 'Content-Type': 'application/json' },
        }),
      send: (data: any) => new Response(data, { status: code }),
      redirect: (url: string) => Response.redirect(url, code),
      setHeader: () => {},
      end: () => new Response(null, { status: code }),
    }),
    json: (data: any) => 
      new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      }),
    send: (data: any) => new Response(data),
    redirect: (url: string) => Response.redirect(url),
    setHeader: () => {},
  };
  
  return handler(compatibleReq, compatibleRes);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const params = await context.params;
  const nextauth = params.nextauth || [];
  
  // Create query object with nextauth array - NextAuth expects this format
  const query: any = {
    nextauth: Array.isArray(nextauth) ? nextauth : [nextauth].filter(Boolean),
  };
  
  // Add URL search params
  const url = new URL(req.url);
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  // Create compatible req/res objects
  const compatibleReq: any = {
    ...req,
    query,
    url: req.url,
    method: req.method,
    headers: req.headers,
  };
  
  const compatibleRes: any = {
    status: (code: number) => ({
      json: (data: any) => 
        new Response(JSON.stringify(data), {
          status: code,
          headers: { 'Content-Type': 'application/json' },
        }),
      send: (data: any) => new Response(data, { status: code }),
      redirect: (url: string) => Response.redirect(url, code),
      setHeader: () => {},
      end: () => new Response(null, { status: code }),
    }),
    json: (data: any) => 
      new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      }),
    send: (data: any) => new Response(data),
    redirect: (url: string) => Response.redirect(url),
    setHeader: () => {},
  };
  
  return handler(compatibleReq, compatibleRes);
}
