"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME, ADMIN_SESSION_TTL_SECONDS, adminEnv, createAdminSessionSignature, safeEqual } from "@/lib/admin-auth";

export async function loginAdmin(formData: FormData) {
  const username = formData.get("username");
  const password = formData.get("password");
  const expectedUsername = adminEnv("ADMIN_USERNAME");
  const expectedPassword = adminEnv("ADMIN_PASSWORD");
  const signature = createAdminSessionSignature();

  if (!expectedUsername || !expectedPassword || !signature) {
    redirect("/admin/login?error=config");
  }

  const valid = typeof username === "string"
    && typeof password === "string"
    && safeEqual(username, expectedUsername)
    && safeEqual(password, expectedPassword);

  if (!valid) {
    redirect("/admin/login?error=1");
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, signature, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
    path: "/admin",
  });

  redirect("/admin");
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/admin",
  });
  redirect("/admin/login");
}
