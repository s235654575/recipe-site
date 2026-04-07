import Link from "next/link";
import { auth, signOut } from "@/auth";
import { AdminNav } from "@/components/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-[60vh] border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">後台</h1>
          <p className="mt-1 text-sm text-zinc-500">管理食譜內容（需 Google 登入）</p>
          {session?.user?.email && (
            <p className="mt-2 text-xs text-zinc-400">{session.user.email}</p>
          )}
        </div>
        {session && (
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              回到前台
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="rounded-full bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-200"
              >
                登出
              </button>
            </form>
          </div>
        )}
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <AdminNav />
        {children}
      </div>
    </div>
  );
}
