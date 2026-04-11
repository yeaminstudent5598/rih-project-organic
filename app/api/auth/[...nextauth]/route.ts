import NextAuth from "next-auth";
import { NextAuthOptions, Session, User, Account } from "next-auth";
import { JWT } from "next-auth/jwt";

import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { UserService } from "@/modules/user/user.service";
import UserSchema from "@/modules/user/user.model";
import dbConnect from "@/app/lib/dbConnect";
import { signJwtToken } from "@/app/lib/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        
        await dbConnect();
        
        const user = await UserService.findUserByEmailWithPassword(
          credentials.email
        );
        if (!user) return null;
        
        const isValid = await user.comparePassword(credentials.password);
        if (!isValid) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role, 
        };
      },
    }),
  ],
  callbacks: {
    // ✅ FIX: account প্যারামিটার যোগ করা হয়েছে Google লগইন হ্যান্ডল করার জন্য
    async jwt({ token, user, account }: { token: JWT, user?: User | any, account?: Account | null }) {
      if (user) {
        if (account?.provider === "google") {
          // Google লগইন হলে ডাটাবেস থেকে আসল ইউজারের _id নিতে হবে
          await dbConnect();
          const dbUser = await UserSchema.findOne({ email: user.email });
          if (dbUser) {
            token.id = dbUser._id.toString(); // ডাটাবেসের আসল _id
            token.role = dbUser.role;
          }
        } else {
          // Credentials লগইন হলে সরাসরি user.id ব্যবহার করা যাবে
          token.id = user.id;
          token.role = user.role; 
        }
      }

      const tokenData = {
        userId: token.id as string,
        role: token.role as string,
      };
      
      token.customAccessToken = signJwtToken(tokenData);
      
      return token;
    },
    async session({ session, token }: { session: Session, token: JWT }) {
      if (token && session.user) { 
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        
        (session as any).accessToken = token.customAccessToken as string;
      }
      return session;
    },
    async signIn({ user, account }) {
      await dbConnect();
      if (account?.provider === "google") {
        const existingUser = await UserSchema.findOne({ email: user.email });
        if (!existingUser) {
          await UserSchema.create({
            name: user.name,
            email: user.email,
            password: "google_oauth_dummy", 
            role: 'user' 
          });
        }
      }
      return true;
    },
  },
  pages: {
    signIn: "/auth/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };