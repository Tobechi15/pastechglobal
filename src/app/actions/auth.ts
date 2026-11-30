"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export type LoginState = { error?: string };

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const callbackUrlRaw = String(formData.get("callbackUrl") ?? "/admin");
  const callbackUrl = callbackUrlRaw.startsWith("/admin") ? callbackUrlRaw : "/admin";

  if (!email || !password) {
    return { error: "Enter your email address and password." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { error: "Those credentials do not match an active account." };
      }
      return { error: error.message || "Unable to sign in. Please try again." };
    }
    // NextAuth's redirect error must be rethrown so the redirect completes.
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
