import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getCurrentUser, hasPermission, type SessionUser } from "@/lib/auth-user";
import type { PermissionKey } from "@/lib/permissions";

/** Auth.js session check without an extra permission. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return getCurrentUser(session.user.id);
}

/** Page guard: unauthenticated users go to login, unauthorised users to 403. */
export async function requirePageUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePagePermission(permission: PermissionKey): Promise<SessionUser> {
  const user = await requirePageUser();
  if (!hasPermission(user, permission)) redirect("/admin/forbidden");
  return user;
}

/** Action guard: throws if the caller lacks the permission. */
export async function requireActionPermission(permission: PermissionKey): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  if (!hasPermission(user, permission)) {
    throw new Error("You do not have permission to perform this action.");
  }
  return user;
}

export async function requireActionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  return user;
}
