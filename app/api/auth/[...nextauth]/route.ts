// app/api/auth/[...nextauth]/route.ts
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import dbConnect from "@/app/lib/dbConnect";
import { UserService } from "@/modules/user/user.service";
import { signJwtToken } from "@/app/lib/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        await dbConnect();
        
        if (!credentials?.identifier || !credentials?.password) {
          throw new Error("Email/Phone and Password are required");
        }

        // 🟢 ডাটাবেস থেকে ইমেইল অথবা ফোন নাম্বার দিয়ে ইউজার খোঁজা
        const user = await UserService.findUserByIdentifierWithPassword(credentials.identifier);
        
        if (!user || !(await user.comparePassword(credentials.password))) {
          throw new Error("Invalid Email/Phone or Password");
        }

        // 🟢 ইউজারের জন্য অ্যাক্সেস টোকেন তৈরি করা (যেটা আপনার অন্যান্য API-তে কাজে লাগবে)
        const jwtPayload = { userId: user._id.toString(), role: user.role };
        const accessToken = signJwtToken(jwtPayload);

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email || user.phone, // ইমেইল না থাকলে ফোন নাম্বার দেখাবে
          role: user.role,
          accessToken: accessToken,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.accessToken = (user as any).accessToken;
      }
      // Google লগইনের ক্ষেত্রে কাস্টম টোকেন জেনারেট করা (ঐচ্ছিক)
      if (account?.provider === "google" && user) {
         const jwtPayload = { userId: user.id.toString(), role: 'user' };
         token.accessToken = signJwtToken(jwtPayload);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session as any).accessToken = token.accessToken;
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };