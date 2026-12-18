import "server-only";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getEnvVar } from "@/lib/env";

export const SESSION_COOKIE_NAME = "ip_session";
const SHORT_SESSION_SECONDS = 60 * 60 * 12; // 12 hours
const LONG_SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAuthSecret() {
  const secret = getEnvVar("AUTH_SECRET");
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET is not configured or is shorter than 16 characters. Set a strong secret in .env or .env.local.",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(user, { remember = true } = {}) {
  const ttlSeconds = remember ? LONG_SESSION_SECONDS : SHORT_SESSION_SECONDS;
  return new SignJWT({
    sub: user.id,
    role: user.role,
    email: user.email,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(token) {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (!payload?.sub || !payload?.role) return null;
    return payload;
  } catch {
    return null;
  }
}

export function attachSessionCookie(response, token, { remember = true } = {}) {
  const maxAge = remember ? LONG_SESSION_SECONDS : undefined;
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(maxAge ? { maxAge } : {}),
  });
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

const ROLE_TO_UI = {
  ADMIN: "admin",
  WORKER: "worker",
  USER: "user",
};

const STATUS_TO_UI = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
};

export function serializeUser(user) {
  if (!user) return null;
  const profile = user.profile || {};
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: ROLE_TO_UI[user.role] || "user",
    status: STATUS_TO_UI[user.status] || "Active",
    avatarUrl: user.avatarUrl || null,
    education: profile.education || "",
    university: profile.university || "",
    fieldOfStudy: profile.fieldOfStudy || "",
    experienceLevel: profile.experienceLevel || "Beginner",
    targetRole: profile.targetJobRole || "",
    skills: Array.isArray(profile.skills) ? profile.skills : [],
    bio: profile.bio || "",
    specialty: profile.specialty || "",
    createdAt: user.createdAt?.toISOString?.() ?? user.createdAt,
  };
}

const globalForAuthCache = globalThis;
const USER_CACHE_TTL_MS = 20_000;

function getUserCache() {
  if (!globalForAuthCache.__ipUserCache) {
    globalForAuthCache.__ipUserCache = new Map();
  }
  return globalForAuthCache.__ipUserCache;
}

export function invalidateUserCache(userId) {
  if (!userId) return;
  getUserCache().delete(userId);
}

export async function getCurrentUser({ fresh = false } = {}) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = await verifySessionToken(token);
    if (!payload) return null;

    const cache = getUserCache();
    if (!fresh) {
      const cached = cache.get(payload.sub);
      if (cached && cached.expiresAt > Date.now()) {
        return cached.user;
      }
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profile: true },
    });

    if (!user || user.status !== "ACTIVE") {
      cache.delete(payload.sub);
      return null;
    }

    cache.set(payload.sub, { user, expiresAt: Date.now() + USER_CACHE_TTL_MS });
    if (cache.size > 1000) {
      const now = Date.now();
      for (const [k, v] of cache.entries()) {
        if (v.expiresAt <= now) cache.delete(k);
      }
    }

    return user;
  } catch {
    return null;
  }
}

export async function requireAuth(allowedRoles) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ message: "Authentication required. Please sign in." }, { status: 401 }),
    };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      error: NextResponse.json({ message: "You do not have permission to perform this action." }, { status: 403 }),
    };
  }
  return { user, error: null };
}
