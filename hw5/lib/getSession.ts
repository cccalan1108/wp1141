import { cookies } from "next/headers";
import { prisma } from "./prisma";

export async function getSession() {
  try {
    const cookieStore = await cookies();
    // Try different cookie names that NextAuth might use
    const sessionToken = 
      cookieStore.get("next-auth.session-token")?.value ||
      cookieStore.get("__Secure-next-auth.session-token")?.value ||
      cookieStore.get("authjs.session-token")?.value ||
      cookieStore.get("__Secure-authjs.session-token")?.value;
    
    if (!sessionToken) {
      return null;
    }

    // Find session in database
    const session = await prisma.session.findUnique({
      where: { sessionToken },
      include: {
        user: {
          select: {
            id: true,
            userId: true,
            email: true,
            name: true,
            image: true,
          },
        },
      },
    });

    if (!session || session.expires < new Date()) {
      return null;
    }

    // Apply session callback from authOptions
    const sessionData = {
      user: {
        id: session.user.id,
        userId: session.user.userId,
        email: session.user.email,
        name: session.user.name,
        image: session.user.image,
      },
      expires: session.expires.toISOString(),
    };

    // Apply custom session callback manually to avoid NextAuth internal calls
    // We replicate the session callback logic here
    if (sessionData.user) {
      sessionData.user.id = session.user.id;
      sessionData.user.userId = session.user.userId;
    }

    return sessionData;
  } catch (error) {
    console.error("Error getting session:", error);
    return null;
  }
}

