import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { accountConfig } from "./config";

export async function accountClient(writeCookies = false) {
  const config = accountConfig();
  if (!config) notFound();
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: config.secure, sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        if (!writeCookies) return;
        for (const { name, value, options } of values) jar.set(name, value, options);
      },
    },
  });
}

export async function requireAccount(writeCookies = false) {
  const client = await accountClient(writeCookies);
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user || user.is_anonymous || !user.email_confirmed_at) redirect("/sign-in/?notice=sign-in-required");
  return { client, user };
}

export async function requireMarketplaceAdmin(writeCookies = false) {
  const auth = await requireAccount(writeCookies);
  const { data: member, error } = await auth.client.rpc("is_marketplace_admin");
  if (error || member !== true) redirect("/account/?notice=admin-required");
  return auth;
}
