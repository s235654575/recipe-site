"use server";

import { signIn } from "@/auth";

export async function signInWithGoogle(formData: FormData) {
  const raw = formData.get("callbackUrl");
  const redirectTo =
    typeof raw === "string" && raw.startsWith("/") ? raw : "/admin";
  await signIn("google", { redirectTo });
}
