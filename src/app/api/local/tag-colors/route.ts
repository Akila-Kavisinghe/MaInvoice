import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/auth";
import { localModeUnavailable } from "@/lib/local-mode";
import { hasInvoiceDir } from "@/lib/library";
import { readTagColors, setTagColor } from "@/lib/tag-color-store";
import { tagColorSchema } from "@/lib/validation";

export const runtime = "nodejs";

/** User-chosen grouping-tag colours (tag name → palette key). */
export async function GET() {
  const gate = localModeUnavailable();
  if (gate) return gate;
  if (!hasInvoiceDir()) return NextResponse.json({ colors: {} });
  return NextResponse.json({ colors: await readTagColors() });
}

/** Set a tag's colour; `color: null` resets it to the default. */
export async function POST(req: Request) {
  const gate = localModeUnavailable();
  if (gate) return gate;
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  }
  if (!hasInvoiceDir()) {
    return NextResponse.json({ error: "Choose an invoice folder first" }, { status: 400 });
  }

  const parsed = tagColorSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Pick a tag and a colour" }, { status: 400 });
  }
  return NextResponse.json({
    colors: await setTagColor(parsed.data.name, parsed.data.color),
  });
}
