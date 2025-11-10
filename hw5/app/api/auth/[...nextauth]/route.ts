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

// Helper function to create compatible req/res objects
function createNextAuthCompatible(req: Request, params: { nextauth: string[] }) {
  const url = new URL(req.url);
  const nextauth = params.nextauth || [];
  
  // Create query object - NextAuth expects this format
  const query: Record<string, string | string[]> = {
    nextauth: Array.isArray(nextauth) && nextauth.length > 0 ? nextauth : [],
  };
  
  // Add URL search params
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  
  // Create compatible request object
  const compatibleReq: any = Object.create(req);
  compatibleReq.query = query;
  compatibleReq.url = req.url;
  compatibleReq.method = req.method;
  compatibleReq.headers = req.headers;
  
  // Create compatible response object
  let response: Response | null = null;
  const compatibleRes: any = {
    status: (code: number) => ({
      json: (data: any) => {
        response = new Response(JSON.stringify(data), {
          status: code,
          headers: { 'Content-Type': 'application/json' },
        });
        return response;
      },
      send: (data: any) => {
        response = new Response(data, { status: code });
        return response;
      },
      redirect: (url: string) => {
        response = Response.redirect(url, code);
        return response;
      },
      setHeader: () => {},
      end: () => {
        response = new Response(null, { status: code });
        return response;
      },
    }),
    json: (data: any) => {
      response = new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' },
      });
      return response;
    },
    send: (data: any) => {
      response = new Response(data);
      return response;
    },
    redirect: (url: string) => {
      response = Response.redirect(url);
      return response;
    },
    setHeader: () => {},
  };
  
  return { compatibleReq, compatibleRes, getResponse: () => response };
}

export async function GET(
  req: Request,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const params = await context.params;
  const { compatibleReq, compatibleRes, getResponse } = createNextAuthCompatible(req, params);
  
  const result = await handler(compatibleReq, compatibleRes);
  return result || getResponse() || new Response(null, { status: 500 });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const params = await context.params;
  const { compatibleReq, compatibleRes, getResponse } = createNextAuthCompatible(req, params);
  
  const result = await handler(compatibleReq, compatibleRes);
  return result || getResponse() || new Response(null, { status: 500 });
}
