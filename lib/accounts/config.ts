export function hasAccountSettings() {
  return [process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY,
    process.env.SKILL_SWAPPER_ORIGIN, process.env.ACCOUNT_RECOVERY_SECRET].some(Boolean);
}

export function localDemoEnabled() {
  return process.env.NODE_ENV === "development" && !hasAccountSettings();
}

export function accountConfig() {
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SKILL_SWAPPER_ORIGIN, ACCOUNT_RECOVERY_SECRET } = process.env;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_") ||
      !SKILL_SWAPPER_ORIGIN || !ACCOUNT_RECOVERY_SECRET || ACCOUNT_RECOVERY_SECRET.length < 32) return null;

  try {
    const origin = new URL(SKILL_SWAPPER_ORIGIN);
    const endpoint = new URL(SUPABASE_URL);
    const allowed = (url: URL) => url.protocol === "https:" ||
      (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname));
    if (!allowed(origin) || !allowed(endpoint) || origin.username || origin.password ||
        endpoint.username || endpoint.password || origin.href !== origin.origin + "/" ||
        endpoint.href !== endpoint.origin + "/") return null;
    return {
      origin: origin.origin,
      url: endpoint.origin,
      key: SUPABASE_PUBLISHABLE_KEY,
      secure: origin.protocol === "https:",
      recoverySecret: ACCOUNT_RECOVERY_SECRET,
    };
  } catch {
    return null;
  }
}

