import { createSafeJson } from "@/utils/common";
import NextAuth, { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "code-login",
      name: "Code Login",
      credentials: {
        verificationCode: { label: "Verification Code", type: "text" },
      },

      async authorize({ verificationCode }) {
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_SERVER_URL}/auth/verify-account`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ verificationCode }),
            }
          );

          console.log({ verificationCode });

          // Read raw response first
          const raw = await res.text();
          console.log("🟥 RAW RESPONSE:", raw);

          // Try parse JSON, fallback to text
          let data: any;
          try {
            data = JSON.parse(raw);
          } catch (err) {
            console.warn("⚠️ Response is NOT JSON. Using text fallback.");
            data = { message: raw };
          }

          console.log("🟡 Parsed response:", data);

          // Backend returned error
          if (!res.ok) {
            console.error("❌ Backend error:", data);
            throw new Error(data?.message || "VERIFICATION_FAILED");
          }

          // Tokens must exist
          if (!data?.data?.accessToken || !data?.data?.refreshToken) {
            console.error("❌ Missing tokens in backend response:", data);
            throw new Error("MISSING_TOKENS");
          }

          // All good → return minimal user
          return {
            id: "anonymous",
            accessToken: data?.data?.accessToken,
            refreshToken: data?.data?.refreshToken,
          };
        } catch (err) {
          console.error("❌ authorize() unexpected error:", err);
          throw new Error("AUTH_ERROR");
        }
      },
    }),
    CredentialsProvider({
      id: "email-login",
      name: "Email Login",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize({ email, password }) {
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_SERVER_URL}/auth/login`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password }),
            }
          );

          const raw = await res.text();
          console.log("🟥 RAW RESPONSE (email-login):", raw);

          const data = createSafeJson(raw);
          console.log("🟡 Parsed (email-login):", data);

          if (!res.ok) throw new Error(data?.message || "LOGIN_FAILED");

          if (!data?.data?.accessToken || !data?.data?.refreshToken) {
            throw new Error("MISSING_TOKENS");
          }

          return {
            id: data?.data?.userId || "anonymous",
            accessToken: data.data.accessToken,
            refreshToken: data.data.refreshToken,
          };
        } catch (err) {
          console.error("❌ authorize(email-login) error:", err);
          throw new Error("AUTH_ERROR");
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  } as const,

  callbacks: {
    async jwt({ token, user }) {
      // First login
      if (user) {
        token.id = user.id;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        console.log("🟢 jwt() saved tokens:", token);
      }

      return token;
    },

    async session({ session, token }) {
      console.log("🔵 session() called", { session, token });

      session.user = { id: token.id };
      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;

      console.log("🟢 session() final:", session);
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
