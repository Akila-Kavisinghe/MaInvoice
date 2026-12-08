"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui";
import type { BusinessInfo } from "./lib-types";

const BLANK = {
  fromName: "",
  fromDetails: "",
  billToName: "",
  billToDetails: "",
  invoiceNumber: "",
  issueDate: "",
  dueDate: "",
  eventName: "",
  eventDate: "",
  venue: "",
  description: "",
  amount: "",
  paymentInstructions: "",
  notes: "",
};

/** The business as free-form "From" lines, in the order generated PDFs use. */
function businessDetails(b: BusinessInfo): string {
  return [b.address, b.phone, b.email, b.taxNumber ? `Tax / HST #: ${b.taxNumber}` : ""]
    .filter(Boolean)
    .join("\n");
}

/**
 * A one-off invoice PDF that is never filed or tracked — every field is
 * free-form and optional (clear everything for a blank template). Submits as
 * a plain form into a new window so the PDF opens in the viewer, where it can
 * be saved or printed.
 */
export default function ScratchForm({ business }: { business: BusinessInfo }) {
  const [form, setForm] = useState(() => ({
    ...BLANK,
    issueDate: new Date().toLocaleDateString("en-CA"),
  }));

  // Business details load async — prefill From once, unless already typed in.
  useEffect(() => {
    setForm((f) =>
      f.fromName || f.fromDetails
        ? f
        : { ...f, fromName: business.name, fromDetails: businessDetails(business) },
    );
  }, [business]);

  function update<K extends keyof typeof BLANK>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <Card className="mt-6 p-5">
      <div>
        <h2 className="text-lg font-semibold text-ink">Blank invoice</h2>
        <p className="mt-1 text-sm text-dim">
          A one-off PDF from scratch. It isn&apos;t saved to your library —
          save or print it from the viewer. Every field is optional.
        </p>
      </div>

      <form
        method="POST"
        action="/api/local/scratch-invoice"
        target="_blank"
        className="mt-4 space-y-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>From</Label>
            <Input
              name="fromName"
              value={form.fromName}
              onChange={(e) => update("fromName", e.target.value)}
              placeholder="Your name or business"
            />
            <Textarea
              name="fromDetails"
              rows={3}
              className="mt-2"
              value={form.fromDetails}
              onChange={(e) => update("fromDetails", e.target.value)}
              placeholder="Address, email, phone…"
            />
          </div>
          <div>
            <Label>Bill to</Label>
            <Input
              name="billToName"
              value={form.billToName}
              onChange={(e) => update("billToName", e.target.value)}
              placeholder="Client or venue"
            />
            <Textarea
              name="billToDetails"
              rows={3}
              className="mt-2"
              value={form.billToDetails}
              onChange={(e) => update("billToDetails", e.target.value)}
              placeholder="Address, email…"
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Invoice #</Label>
            <Input
              name="invoiceNumber"
              value={form.invoiceNumber}
              onChange={(e) => update("invoiceNumber", e.target.value)}
            />
          </div>
          <div>
            <Label>Issue date</Label>
            <Input
              type="date"
              name="issueDate"
              value={form.issueDate}
              onChange={(e) => update("issueDate", e.target.value)}
            />
          </div>
          <div>
            <Label>Due date</Label>
            <Input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={(e) => update("dueDate", e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Event</Label>
            <Input
              name="eventName"
              value={form.eventName}
              onChange={(e) => update("eventName", e.target.value)}
            />
          </div>
          <div>
            <Label>Event date</Label>
            <Input
              type="date"
              name="eventDate"
              value={form.eventDate}
              onChange={(e) => update("eventDate", e.target.value)}
            />
          </div>
          <div>
            <Label>Venue</Label>
            <Input
              name="venue"
              value={form.venue}
              onChange={(e) => update("venue", e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-[1fr_10rem] gap-3">
          <div>
            <Label>Description</Label>
            <Input
              name="description"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Live performance — 2 sets"
            />
          </div>
          <div>
            <Label>Amount</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                $
              </span>
              <Input
                type="number"
                name="amount"
                inputMode="decimal"
                step="0.01"
                min="0"
                className="pl-7"
                value={form.amount}
                onChange={(e) => update("amount", e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>
        <div>
          <Label>Payment instructions</Label>
          <Textarea
            name="paymentInstructions"
            rows={2}
            value={form.paymentInstructions}
            onChange={(e) => update("paymentInstructions", e.target.value)}
          />
        </div>
        <div>
          <Label>Notes</Label>
          <Textarea
            name="notes"
            rows={2}
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setForm(BLANK)}
            title="Empty every field — prints a blank template"
          >
            Clear everything
          </Button>
          <Button type="submit" className="flex-1">
            Open PDF
          </Button>
        </div>
      </form>
    </Card>
  );
}
