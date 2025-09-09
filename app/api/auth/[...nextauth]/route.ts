// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import dbConnect from "@/lib/dbConnect";
import AdminUserModel from "@/models/AdminUser";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        await dbConnect();
        
        // Find the user by username. Crucially, we use .select('+password') 
        // to override the `select: false` in our schema for this specific query.
        const user = await AdminUserModel.findOne({ username: credentials.username }).select('+password');

        if (!user) {
          console.log("No user found with that username.");
          return null;
        }

        // Use our custom method to compare the provided password with the hashed one
        const isPasswordCorrect = await user.comparePassword(credentials.password);

        if (!isPasswordCorrect) {
          console.log("Password is not correct.");
          return null;
        }
        
        // If everything is correct, return the user object (without the password)
        return {
          id: user._id.toString(),
          username: user.username,
          role: user.role,
        };
      }
    })
  ],
  session: {
    strategy: "jwt", // Use JSON Web Tokens for session management
  },
  callbacks: {
    // This callback is called whenever a JWT is created or updated.
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // @ts-ignore
        token.role = user.role;
      }
      return token;
    },
    // This callback is called whenever a session is checked.
    async session({ session, token }) {
      if (session.user) {
        // @ts-ignore
        session.user.id = token.id;
        // @ts-ignore
        session.user.role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/admin/login', // Redirect users to this page for login
  },
  secret: process.env.NEXTAUTH_SECRET, // Your secret for signing JWTs
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };