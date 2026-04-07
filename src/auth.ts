import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

function parseAllowedEmails(): string[] | null {
  const raw = process.env.ALLOWED_ADMIN_EMAILS?.trim();
  if (!raw) return null;
  const list = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.length ? list : null;
}

function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowed = parseAllowedEmails();
  if (!allowed) return true;
  return allowed.includes(email.toLowerCase());
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      return isAllowedEmail(user.email);
    },
    async jwt({ token, user }) {
      if (user?.email) token.email = user.email;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.email) {
        session.user.email = token.email as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/admin/login",
  },
});
