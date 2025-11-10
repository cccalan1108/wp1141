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
  try {
    const params = await context.params;
    const nextauth = params?.nextauth || [];
    
    // Build query object - NextAuth expects this format
    const url = new URL(req.url);
    const query: any = {};
    query.nextauth = nextauth;
    
    // Add URL search params
    url.searchParams.forEach((value, key) => {
      query[key] = value;
    });
    
    // Create request object with query property
    // NextAuth expects req.query to be accessible, so we create a proxy-like object
    const reqWithQuery: any = new Proxy(req, {
      get(target, prop) {
        if (prop === 'query') {
          return query;
        }
        // @ts-ignore
        return target[prop];
      },
      has(target, prop) {
        return prop === 'query' || prop in target;
      },
      ownKeys(target) {
        return [...Reflect.ownKeys(target), 'query'];
      },
      getOwnPropertyDescriptor(target, prop) {
        if (prop === 'query') {
          return {
            enumerable: true,
            configurable: true,
            value: query,
          };
        }
        return Reflect.getOwnPropertyDescriptor(target, prop);
      },
    });
    
    // Create response object
    let resResponse: Response | null = null;
    const res: any = {
      status: (code: number) => ({
        json: (data: any) => {
          resResponse = new Response(JSON.stringify(data), {
            status: code,
            headers: { 'Content-Type': 'application/json' },
          });
          return resResponse;
        },
        send: (data: any) => {
          resResponse = new Response(data, { status: code });
          return resResponse;
        },
        redirect: (redirectUrl: string) => {
          resResponse = Response.redirect(redirectUrl, code);
          return resResponse;
        },
        setHeader: () => {},
        end: () => {
          resResponse = new Response(null, { status: code });
          return resResponse;
        },
      }),
      json: (data: any) => {
        resResponse = new Response(JSON.stringify(data), {
          headers: { 'Content-Type': 'application/json' },
        });
        return resResponse;
      },
      send: (data: any) => {
        resResponse = new Response(data);
        return resResponse;
      },
      redirect: (redirectUrl: string) => {
        resResponse = Response.redirect(redirectUrl);
        return resResponse;
      },
      setHeader: () => {},
    };
    
    const result = await handler(reqWithQuery, res);
    return result || resResponse || new Response(null, { status: 500 });
  } catch (error) {
    console.error("NextAuth GET error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  try {
    const params = await context.params;
    const nextauth = params?.nextauth || [];
    
    // Build query object - NextAuth expects this format
    const url = new URL(req.url);
    const query: any = {};
    query.nextauth = nextauth;
    
    // Add URL search params
    url.searchParams.forEach((value, key) => {
      query[key] = value;
    });
    
    // Create request object with query property
    // NextAuth expects req.query to be accessible, so we create a proxy-like object
    const reqWithQuery: any = new Proxy(req, {
      get(target, prop) {
        if (prop === 'query') {
          return query;
        }
        // @ts-ignore
        return target[prop];
      },
      has(target, prop) {
        return prop === 'query' || prop in target;
      },
      ownKeys(target) {
        return [...Reflect.ownKeys(target), 'query'];
      },
      getOwnPropertyDescriptor(target, prop) {
        if (prop === 'query') {
          return {
            enumerable: true,
            configurable: true,
            value: query,
          };
        }
        return Reflect.getOwnPropertyDescriptor(target, prop);
      },
    });
    
    // Create response object
    let resResponse: Response | null = null;
    const res: any = {
      status: (code: number) => ({
        json: (data: any) => {
          resResponse = new Response(JSON.stringify(data), {
            status: code,
            headers: { 'Content-Type': 'application/json' },
          });
          return resResponse;
        },
        send: (data: any) => {
          resResponse = new Response(data, { status: code });
          return resResponse;
        },
        redirect: (redirectUrl: string) => {
          resResponse = Response.redirect(redirectUrl, code);
          return resResponse;
        },
        setHeader: () => {},
        end: () => {
          resResponse = new Response(null, { status: code });
          return resResponse;
        },
      }),
      json: (data: any) => {
        resResponse = new Response(JSON.stringify(data), {
          headers: { 'Content-Type': 'application/json' },
        });
        return resResponse;
      },
      send: (data: any) => {
        resResponse = new Response(data);
        return resResponse;
      },
      redirect: (redirectUrl: string) => {
        resResponse = Response.redirect(redirectUrl);
        return resResponse;
      },
      setHeader: () => {},
    };
    
    const result = await handler(reqWithQuery, res);
    return result || resResponse || new Response(null, { status: 500 });
  } catch (error) {
    console.error("NextAuth POST error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
