/**
 * Canadian sole-proprietorship bookkeeping knowledge (form T2125,
 * "Statement of Business or Professional Activities").
 *
 * Every expense-side entry in the library (inbound invoices, uploaded
 * purchases) eventually belongs to one T2125 reporting category, so at tax
 * time a calendar year can be summed straight into the form's expense lines.
 * Categories are assigned MANUALLY via the dropdown on each invoice row.
 *
 * Capital assets are deliberately separated: equipment with lasting value
 * (instruments, computers, PA systems…) is generally NOT fully expensed in
 * the purchase year — it's depreciated via Capital Cost Allowance (CCA).
 * Each purchase is filed under its CCA class (Class 8, Class 12, …) so the
 * year's additions can be read straight into Area A of the form. This app
 * only tracks which class an asset belongs to; it does not compute CCA.
 */

export interface TaxCategory {
  id: string;
  label: string;
  /** T2125 line number(s), shown for cross-referencing with the form. */
  line: string;
  /** Capital assets are reported via CCA (Area A), not as a current expense. */
  capital?: boolean;
  /** CCA class number, e.g. "8". Unset on the generic "class not set" bucket. */
  ccaClass?: string;
  /** Declining-balance rate for the class, shown as a reminder only. */
  ccaRate?: string;
  /** What typically belongs in the class — shown as a hint in the UI. */
  hint?: string;
}

export const TAX_CATEGORIES: TaxCategory[] = [
  { id: "advertising", label: "Advertising", line: "8521" },
  // Meals & entertainment are generally only 50% deductible — the summary
  // surfaces the gross total; the 50% rule is applied on the form itself.
  { id: "meals-entertainment", label: "Meals & Entertainment", line: "8523" },
  { id: "insurance", label: "Insurance", line: "8690" },
  { id: "interest-bank", label: "Interest & Bank Charges", line: "8710" },
  { id: "business-taxes-licences", label: "Business Taxes / Licences / Memberships", line: "8760" },
  { id: "office", label: "Office Expenses", line: "8810" },
  { id: "supplies", label: "Supplies", line: "8811" },
  { id: "professional-fees", label: "Professional Fees", line: "8860" },
  { id: "management-fees", label: "Management Fees", line: "8871" },
  { id: "rent", label: "Rent", line: "8910" },
  { id: "repairs-maintenance", label: "Repairs & Maintenance", line: "8960" },
  { id: "contract-labour", label: "Salaries / Contract Labour", line: "9060 / 8360" },
  { id: "travel", label: "Travel", line: "9200" },
  { id: "utilities-phone-internet", label: "Utilities / Phone / Internet", line: "9220" },
  { id: "delivery-freight", label: "Delivery / Freight", line: "9275" },
  { id: "motor-vehicle", label: "Motor Vehicle Expenses", line: "9281" },
  { id: "other", label: "Other Expenses", line: "9270" },
  // Capital assets, one entry per CCA class. Additions go in Area A; the
  // resulting CCA claim lands on line 9936.
  {
    id: "capital-class-8",
    label: "Capital Asset — Class 8",
    line: "9936",
    capital: true,
    ccaClass: "8",
    ccaRate: "20%",
    hint: "Instruments, amps, PA, pedals, cases and other equipment or furniture not in another class; also tools costing $500 or more",
  },
  {
    id: "capital-class-12",
    label: "Capital Asset — Class 12",
    line: "9936",
    capital: true,
    ccaClass: "12",
    ccaRate: "100%",
    hint: "Tools costing less than $500 each (hand tools, hand-held power tools); being under $500 alone does not make gear Class 12",
  },
  {
    id: "capital-class-10",
    label: "Capital Asset — Class 10",
    line: "9936",
    capital: true,
    ccaClass: "10",
    ccaRate: "30%",
    hint: "Motor vehicles",
  },
  {
    id: "capital-class-50",
    label: "Capital Asset — Class 50",
    line: "9936",
    capital: true,
    ccaClass: "50",
    ccaRate: "55%",
    hint: "Computers, tablets and their system software",
  },
  // The original single bucket: kept so already-filed invoices stay valid,
  // and as the place for assets whose class hasn't been decided yet.
  {
    id: "capital-assets",
    label: "Capital Asset — class not set",
    line: "9936",
    capital: true,
    hint: "Pick a CCA class once you know which one applies",
  },
];

export const EXPENSE_CATEGORIES = TAX_CATEGORIES.filter((c) => !c.capital);
export const CAPITAL_CATEGORIES = TAX_CATEGORIES.filter((c) => c.capital);

/** Dropdown text for a category: capital ones carry their CCA rate. */
export function taxCategoryOptionLabel(c: TaxCategory): string {
  return c.ccaRate ? `${c.label} (${c.ccaRate})` : c.label;
}

export const TAX_CATEGORY_IDS = TAX_CATEGORIES.map((c) => c.id);

export function taxCategoryById(id: string | undefined): TaxCategory | undefined {
  return TAX_CATEGORIES.find((c) => c.id === id);
}

/**
 * The category an entry actually reports under: a custom category tag's
 * mapping wins when the tag still exists; otherwise the entry's own
 * taxCategory. `tagMap` is tag name → T2125 category id.
 */
export function effectiveTaxCategoryId(
  entry: { taxCategory?: string; categoryTag?: string },
  tagMap: Record<string, string>,
): string | undefined {
  if (entry.categoryTag && tagMap[entry.categoryTag]) {
    return tagMap[entry.categoryTag];
  }
  return entry.taxCategory;
}
