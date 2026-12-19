import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { backendUrl, type BackendAuthResponse } from "@/lib/backend";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const username = credentials?.username;
        const password = credentials?.password;

        if (typeof username !== "string" || typeof password !== "string") {
          return null;
        }

        try {
          const response = await fetch(`${backendUrl}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: username.trim(), password }),
            cache: "no-store",
          });

          if (!response.ok) {
            return null;
          }

          const data = (await response.json()) as BackendAuthResponse;

          if (!data.access_token || !data.user) {
            return null;
          }

          return {
            id: data.user.id,
            name: data.user.username,
            username: data.user.username,
            accessToken: data.access_token,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.username = user.username ?? user.name ?? "";
        token.accessToken = user.accessToken;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.userId ?? token.sub ?? "";
      session.user.username = token.username ?? token.name ?? "";
      session.accessToken = token.accessToken ?? "";
      return session;
    },
  },
  trustHost: true,
});
