import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/server/db";

export const ADMIN_SESSION_COOKIE = "igdma_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function hashSessionToken(token: string): string {
  const secret = process.env.SESSION_SECRET ?? "";
  return createHash("sha256").update(`${token}:${secret}`).digest("hex");
}

export interface AuthenticatedAdmin {
  sessionId: string;
  userId: string;
  name: string;
  email: string;
  roleName: string;
  permissions: string[];
}

/**
 * Creates a database-backed session and sets an HttpOnly cookie.
 */
export async function createAdminSession(
  userId: string,
  meta?: { ipAddress?: string | null; userAgent?: string | null }
): Promise<void> {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      ipAddress: meta?.ipAddress?.slice(0, 64) ?? null,
      userAgent: meta?.userAgent?.slice(0, 255) ?? null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

/**
 * Resolves the currently signed-in admin user and RBAC permissions.
 */
export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (!rawToken || !process.env.DATABASE_URL) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const session = await db.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await db.session.delete({ where: { id: session.id } }).catch(() => {});
    }
    return null;
  }

  if (!session.user.isActive || session.user.deletedAt) {
    return null;
  }

  return {
    sessionId: session.id,
    userId: session.user.id,
    name: session.user.name,
    email: session.user.email,
    roleName: session.user.role.name,
    permissions: session.user.role.permissions.map((rp) => rp.permission.key),
  };
}

/**
 * Deletes the current session record from the database and clears the cookie.
 */
export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (rawToken && process.env.DATABASE_URL) {
    const tokenHash = hashSessionToken(rawToken);
    await db.session.deleteMany({ where: { tokenHash } }).catch(() => {});
  }

  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
