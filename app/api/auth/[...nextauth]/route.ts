// app/api/auth/[...nextauth]/route.ts
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import dbConnect from "@/app/lib/dbConnect";
import { UserService } from "@/modules/user/user.service";
import User from "@/modules/user/user.model"; // Google ইউজার সেভ করার জন্য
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

        // ডাটাবেস থেকে ইমেইল অথবা ফোন নাম্বার দিয়ে ইউজার খোঁজা
        const user = await UserService.findUserByIdentifierWithPassword(credentials.identifier);
        
        if (!user || !(await user.comparePassword(credentials.password))) {
          throw new Error("Invalid Email/Phone or Password");
        }

        // ইউজারের জন্য অ্যাক্সেস টোকেন তৈরি করা
        const jwtPayload = { userId: user._id.toString(), role: user.role };
        const accessToken = signJwtToken(jwtPayload);

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email || user.phone, 
          role: user.role,
          accessToken: accessToken,
        };
      },
    }),
  ],
  callbacks: {
    // 🟢 Google লগইনের ক্ষেত্রে ইউজারকে ডাটাবেসে সেভ করা
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await dbConnect();
        
        // চেক করা এই ইমেইল দিয়ে ডাটাবেসে আগে থেকে অ্যাকাউন্ট আছে কি না
        let dbUser = await User.findOne({ email: user.email });
        
        if (!dbUser) {
          // না থাকলে নতুন করে সেভ করা (ডিফল্ট রোল 'user')
          dbUser = await User.create({
            name: user.name,
            email: user.email,
            password: Math.random().toString(36).slice(-10), // গুগল লগইনে পাসওয়ার্ড লাগে না, তাই র্যান্ডম দিলাম
            role: "user",
          });
        }
        
        // ডাটাবেসের অরিজিনাল _id টা user অবজেক্টে সেট করে দেওয়া
        user.id = dbUser._id.toString();
        (user as any).role = dbUser.role;
      }
      return true;
    },

    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        
        // Credentials লগইন হলে আগের টোকেনটাই নিবে, Google হলে নতুন করে বানাবে
        if (account?.provider === "google") {
           const jwtPayload = { userId: user.id.toString(), role: (user as any).role };
           token.accessToken = signJwtToken(jwtPayload);
        } else {
           token.accessToken = (user as any).accessToken;
        }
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