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
  
  // Build query object that NextAuth expects
  const url = new URL(req.url);
  const query: any = {};
  
  // Set nextauth as array - this is critical
  query.nextauth = Array.isArray(nextauth) ? nextauth : [];
  
  // Add other query params from URL
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  // Create a mock request object with query property
  const mockReq = {
    ...req,
    query,
    url: req.url,
    method: req.method,
    headers: req.headers,
    body: req.body,
  } as any;
  
  // Create a mock response object
  let finalResponse: Response | null = null;
  const mockRes: any = {
    status: (code: number) => ({
      json: (data: any) => {
        finalResponse = new Response(JSON.stringify(data), {
          status: code,
          headers: { 'Content-Type': 'application/json' },
        });
        return finalResponse;
      },
      send: (data: any) => {
        finalResponse = new Response(data, { status: code });
        return finalResponse;
      },
      redirect: (redirectUrl: string) => {
        finalResponse = Response.redirect(redirectUrl, code);
        return finalResponse;
      },
      setHeader: () => {},
      end: () => {
        finalResponse = new Response(null, { status: code });
        return finalResponse;
      },
    }),
    json: (data: any) => {
      finalResponse = new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      });
      return finalResponse;
    },
    send: (data: any) => {
      finalResponse = new Response(data);
      return finalResponse;
    },
    redirect: (redirectUrl: string) => {
      finalResponse = Response.redirect(redirectUrl);
      return finalResponse;
    },
    setHeader: () => {},
  };
  
  try {
    const result = await handler(mockReq, mockRes);
    return result || finalResponse || new Response(null, { status: 500 });
  } catch (error) {
    console.error('NextAuth handler error:', error);
    return finalResponse || new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const params = await context.params;
  const nextauth = params.nextauth || [];
  
  // Build query object that NextAuth expects
  const url = new URL(req.url);
  const query: any = {};
  
  // Set nextauth as array - this is critical
  query.nextauth = Array.isArray(nextauth) ? nextauth : [];
  
  // Add other query params from URL
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  // Create a mock request object with query property
  const mockReq = {
    ...req,
    query,
    url: req.url,
    method: req.method,
    headers: req.headers,
    body: req.body,
  } as any;
  
  // Create a mock response object
  let finalResponse: Response | null = null;
  const mockRes: any = {
    status: (code: number) => ({
      json: (data: any) => {
        finalResponse = new Response(JSON.stringify(data), {
          status: code,
          headers: { 'Content-Type': 'application/json' },
        });
        return finalResponse;
      },
      send: (data: any) => {
        finalResponse = new Response(data, { status: code });
        return finalResponse;
      },
      redirect: (redirectUrl: string) => {
        finalResponse = Response.redirect(redirectUrl, code);
        return finalResponse;
      },
      setHeader: () => {},
      end: () => {
        finalResponse = new Response(null, { status: code });
        return finalResponse;
      },
    }),
    json: (data: any) => {
      finalResponse = new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      });
      return finalResponse;
    },
    send: (data: any) => {
      finalResponse = new Response(data);
      return finalResponse;
    },
    redirect: (redirectUrl: string) => {
      finalResponse = Response.redirect(redirectUrl);
      return finalResponse;
    },
    setHeader: () => {},
  };
  
  try {
    const result = await handler(mockReq, mockRes);
    return result || finalResponse || new Response(null, { status: 500 });
  } catch (error) {
    console.error('NextAuth handler error:', error);
    return finalResponse || new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
}
