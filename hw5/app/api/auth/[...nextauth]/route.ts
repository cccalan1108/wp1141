import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { CustomPrismaAdapter } from "@/lib/adapter";

export const authOptions: NextAuthOptions = {
  adapter: CustomPrismaAdapter(),

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "database",
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      // 確保用戶和帳號資訊存在
      if (!user || !account) {
        return false;
      }
      // 允許每個 OAuth provider 建立獨立帳號
      return true;
    },
    async redirect({ url, baseUrl }) {
      // 確保重定向到正確的 URL
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
    async session({ session, user }) {
      // 確保 session 包含用戶資訊
      if (session.user) {
        (session.user as any).id = user.id;
      }
      return session;
    },
  },

  debug: process.env.NODE_ENV === "development",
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
    // NextAuth expects req.query to be accessible
    const reqWithQuery: any = {
      ...req,
      query: query,
      url: req.url,
      method: req.method,
      headers: req.headers,
      body: req.body,
      bodyUsed: req.bodyUsed,
      cache: req.cache,
      credentials: req.credentials,
      destination: req.destination,
      integrity: req.integrity,
      keepalive: req.keepalive,
      mode: req.mode,
      redirect: req.redirect,
      referrer: req.referrer,
      referrerPolicy: req.referrerPolicy,
      signal: req.signal,
      clone: req.clone.bind(req),
      arrayBuffer: req.arrayBuffer.bind(req),
      blob: req.blob.bind(req),
      formData: req.formData.bind(req),
      json: req.json.bind(req),
      text: req.text.bind(req),
    };
    
    // Ensure query is enumerable and accessible
    Object.defineProperty(reqWithQuery, 'query', {
      value: query,
      enumerable: true,
      writable: true,
      configurable: true,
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
    // NextAuth expects req.query to be accessible
    const reqWithQuery: any = {
      ...req,
      query: query,
      url: req.url,
      method: req.method,
      headers: req.headers,
      body: req.body,
      bodyUsed: req.bodyUsed,
      cache: req.cache,
      credentials: req.credentials,
      destination: req.destination,
      integrity: req.integrity,
      keepalive: req.keepalive,
      mode: req.mode,
      redirect: req.redirect,
      referrer: req.referrer,
      referrerPolicy: req.referrerPolicy,
      signal: req.signal,
      clone: req.clone.bind(req),
      arrayBuffer: req.arrayBuffer.bind(req),
      blob: req.blob.bind(req),
      formData: req.formData.bind(req),
      json: req.json.bind(req),
      text: req.text.bind(req),
    };
    
    // Ensure query is enumerable and accessible
    Object.defineProperty(reqWithQuery, 'query', {
      value: query,
      enumerable: true,
      writable: true,
      configurable: true,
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

// import NextAuth, { NextAuthOptions } from "next-auth";
// import GoogleProvider from "next-auth/providers/google";
// import GitHubProvider from "next-auth/providers/github";
// import { PrismaAdapter } from "@next-auth/prisma-adapter";
// import { prisma } from "@/lib/prisma";

// export const authOptions: NextAuthOptions = {
//   adapter: PrismaAdapter(prisma),

//   providers: [
//     ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
//       ? [
//           GoogleProvider({
//             clientId: process.env.GOOGLE_CLIENT_ID,
//             clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//           }),
//         ]
//       : []),
//     ...(process.env.GITHUB_ID && process.env.GITHUB_SECRET
//       ? [
//           GitHubProvider({
//             clientId: process.env.GITHUB_ID,
//             clientSecret: process.env.GITHUB_SECRET,
//           }),
//         ]
//       : []),
//   ],

//   pages: {
//     signIn: "/login",
//   },

//   session: {
//     strategy: "database",
//   },

//   callbacks: {
//     async signIn({ user, account, profile }) {
//       // Allow sign in
//       return true;
//     },
//     async session({ session, user }) {
//       // Add user id to session
//       if (session.user) {
//         session.user.id = user.id;
//         session.user.userId = (user as any).userId;
//       }
//       return session;
//     },
//     async redirect({ url, baseUrl }) {
//       // Handle redirect after sign in
//       if (url.startsWith("/")) return `${baseUrl}${url}`;
//       if (new URL(url).origin === baseUrl) return url;
//       return baseUrl;
//     },
//   },
// };

// const handler = NextAuth(authOptions);

// export async function GET(
//   req: Request,
//   context: { params: Promise<{ nextauth: string[] }> }
// ) {
//   try {
//     const params = await context.params;
//     const nextauth = params?.nextauth || [];
    
//     // Build query object - NextAuth expects this format
//     const url = new URL(req.url);
//     const query: any = {};
//     query.nextauth = nextauth;
    
//     // Add URL search params
//     url.searchParams.forEach((value, key) => {
//       query[key] = value;
//     });
    
//     // Create request object with query property
//     // NextAuth expects req.query to be accessible
//     // Create a new object that extends Request with query property
//     const reqWithQuery: any = {
//       ...req,
//       query: query,
//       url: req.url,
//       method: req.method,
//       headers: req.headers,
//       body: req.body,
//       bodyUsed: req.bodyUsed,
//       cache: req.cache,
//       credentials: req.credentials,
//       destination: req.destination,
//       integrity: req.integrity,
//       keepalive: req.keepalive,
//       mode: req.mode,
//       redirect: req.redirect,
//       referrer: req.referrer,
//       referrerPolicy: req.referrerPolicy,
//       signal: req.signal,
//       clone: req.clone.bind(req),
//       arrayBuffer: req.arrayBuffer.bind(req),
//       blob: req.blob.bind(req),
//       formData: req.formData.bind(req),
//       json: req.json.bind(req),
//       text: req.text.bind(req),
//     };
//     // Ensure query is enumerable and accessible
//     Object.defineProperty(reqWithQuery, 'query', {
//       value: query,
//       enumerable: true,
//       writable: true,
//       configurable: true,
//     });
    
//     // Create response object
//     let resResponse: Response | null = null;
//     const res: any = {
//       status: (code: number) => ({
//         json: (data: any) => {
//           resResponse = new Response(JSON.stringify(data), {
//             status: code,
//             headers: { 'Content-Type': 'application/json' },
//           });
//           return resResponse;
//         },
//         send: (data: any) => {
//           resResponse = new Response(data, { status: code });
//           return resResponse;
//         },
//         redirect: (redirectUrl: string) => {
//           resResponse = Response.redirect(redirectUrl, code);
//           return resResponse;
//         },
//         setHeader: () => {},
//         end: () => {
//           resResponse = new Response(null, { status: code });
//           return resResponse;
//         },
//       }),
//       json: (data: any) => {
//         resResponse = new Response(JSON.stringify(data), {
//           headers: { 'Content-Type': 'application/json' },
//         });
//         return resResponse;
//       },
//       send: (data: any) => {
//         resResponse = new Response(data);
//         return resResponse;
//       },
//       redirect: (redirectUrl: string) => {
//         resResponse = Response.redirect(redirectUrl);
//         return resResponse;
//       },
//       setHeader: () => {},
//     };
    
//     const result = await handler(reqWithQuery, res);
//     return result || resResponse || new Response(null, { status: 500 });
//   } catch (error) {
//     console.error("NextAuth GET error:", error);
//     return new Response(JSON.stringify({ error: "Internal server error" }), {
//       status: 500,
//       headers: { 'Content-Type': 'application/json' },
//     });
//   }
// }

// export async function POST(
//   req: Request,
//   context: { params: Promise<{ nextauth: string[] }> }
// ) {
//   try {
//     const params = await context.params;
//     const nextauth = params?.nextauth || [];
    
//     // Build query object - NextAuth expects this format
//     const url = new URL(req.url);
//     const query: any = {};
//     query.nextauth = nextauth;
    
//     // Add URL search params
//     url.searchParams.forEach((value, key) => {
//       query[key] = value;
//     });
    
//     // Create request object with query property
//     // NextAuth expects req.query to be accessible
//     // Create a new object that extends Request with query property
//     const reqWithQuery: any = {
//       ...req,
//       query: query,
//       url: req.url,
//       method: req.method,
//       headers: req.headers,
//       body: req.body,
//       bodyUsed: req.bodyUsed,
//       cache: req.cache,
//       credentials: req.credentials,
//       destination: req.destination,
//       integrity: req.integrity,
//       keepalive: req.keepalive,
//       mode: req.mode,
//       redirect: req.redirect,
//       referrer: req.referrer,
//       referrerPolicy: req.referrerPolicy,
//       signal: req.signal,
//       clone: req.clone.bind(req),
//       arrayBuffer: req.arrayBuffer.bind(req),
//       blob: req.blob.bind(req),
//       formData: req.formData.bind(req),
//       json: req.json.bind(req),
//       text: req.text.bind(req),
//     };
//     // Ensure query is enumerable and accessible
//     Object.defineProperty(reqWithQuery, 'query', {
//       value: query,
//       enumerable: true,
//       writable: true,
//       configurable: true,
//     });
    
//     // Create response object
//     let resResponse: Response | null = null;
//     const res: any = {
//       status: (code: number) => ({
//         json: (data: any) => {
//           resResponse = new Response(JSON.stringify(data), {
//             status: code,
//             headers: { 'Content-Type': 'application/json' },
//           });
//           return resResponse;
//         },
//         send: (data: any) => {
//           resResponse = new Response(data, { status: code });
//           return resResponse;
//         },
//         redirect: (redirectUrl: string) => {
//           resResponse = Response.redirect(redirectUrl, code);
//           return resResponse;
//         },
//         setHeader: () => {},
//         end: () => {
//           resResponse = new Response(null, { status: code });
//           return resResponse;
//         },
//       }),
//       json: (data: any) => {
//         resResponse = new Response(JSON.stringify(data), {
//           headers: { 'Content-Type': 'application/json' },
//         });
//         return resResponse;
//       },
//       send: (data: any) => {
//         resResponse = new Response(data);
//         return resResponse;
//       },
//       redirect: (redirectUrl: string) => {
//         resResponse = Response.redirect(redirectUrl);
//         return resResponse;
//       },
//       setHeader: () => {},
//     };
    
//     const result = await handler(reqWithQuery, res);
//     return result || resResponse || new Response(null, { status: 500 });
//   } catch (error) {
//     console.error("NextAuth POST error:", error);
//     return new Response(JSON.stringify({ error: "Internal server error" }), {
//       status: 500,
//       headers: { 'Content-Type': 'application/json' },
//     });
//   }
// }
