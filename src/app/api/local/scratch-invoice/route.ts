import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/auth";
import { localModeUnavailable } from "@/lib/local-mode";
import { renderScratchInvoicePdf } from "@/lib/pdf";
import { sanitizeForFilename } from "@/lib/format";
import { scratchInvoiceSchema } from "@/lib/validation";

export const runtime = "nodejs";

/**
 * Render a one-off invoice straight back to the browser. Nothing is written
 * to the invoice folder or the manifest — and no folder is required.
 *
 * Takes a plain form POST (the page submits into a new window) rather than
 * JSON: blob: URLs would be handed to the system browser by the desktop
 * shell, while a same-origin response opens in the app's own PDF viewer.
 */
export async function POST(req: Request) {
  const gate = localModeUnavailable();
  if (gate) return gate;
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const raw = Object.fromEntries(
    [...form.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]),
  );
  const parsed = scratchInvoiceSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const pdf = await renderScratchInvoicePdf(parsed.data);
  const name =
    sanitizeForFilename(
      ["Invoice", parsed.data.invoiceNumber, parsed.data.billToName]
        .filter(Boolean)
        .join(" - "),
    ) || "Invoice";
  const filename = `${name}.pdf`;
  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename.replace(/"/g, "")}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "no-store",
    },
  });
}
