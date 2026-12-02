import { redirect } from "next/navigation";
import { getAdminSession, type AuthenticatedAdmin } from "./session";

export interface AdminAccessContext {
  user: AuthenticatedAdmin;
  isPreviewMode: boolean;
}

export function hasPermission(
  user: AuthenticatedAdmin,
  permissionKey: string
): boolean {
  return (
    user.roleName === "SUPER_ADMIN" || user.permissions.includes(permissionKey)
  );
}

/**
 * Enforces admin authentication on `/admin` pages.
 * - When `DATABASE_URL` is configured (or in production): requires a real session.
 * - In local development when `DATABASE_URL` is not configured yet: allows read-only
 *   UI preview so the admin dashboard can be inspected before MySQL setup.
 */
export async function getAdminAccessContext(): Promise<AdminAccessContext> {
  const session = await getAdminSession();
  if (session) {
    return { user: session, isPreviewMode: false };
  }

  const isLocalDevWithoutDb =
    process.env.NODE_ENV === "development" && !process.env.DATABASE_URL;

  if (isLocalDevWithoutDb) {
    return {
      isPreviewMode: true,
      user: {
        sessionId: "local-preview",
        userId: "preview-super-admin",
        name: "Super Admin (Preview)",
        email: "Database not connected",
        roleName: "SUPER_ADMIN",
        permissions: [
          "pages:read",
          "services:manage",
          "portfolio:manage",
          "blog:edit",
          "crm:manage",
          "activity:read",
        ],
      },
    };
  }

  redirect("/admin/login");
}

/**
 * Strict permission guard for all CMS mutations (Server Actions & API routes).
 */
export async function requirePermission(
  permissionKey: string
): Promise<AuthenticatedAdmin> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized: Admin sign-in required.");
  }

  if (
    session.roleName !== "SUPER_ADMIN" &&
    !session.permissions.includes(permissionKey)
  ) {
    throw new Error(`Forbidden: Missing permission "${permissionKey}".`);
  }

  return session;
}
