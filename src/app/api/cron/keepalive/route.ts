import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";
import { redisEnv } from "@/lib/store-redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Daily Vercel cron (see vercel.json). Upstash archives free-tier databases
 * after ~14 days without traffic, which took the whole app down between gigs
 * in Dec 2026. One tiny write a day counts as activity.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  }
  const env = redisEnv();
  if (!env) return NextResponse.json({ ok: false, reason: "no redis" });

  const redis = new Redis(env);
  const at = new Date().toISOString();
  await redis.set("keepalive", at);
  return NextResponse.json({ ok: true, at });
}
