import { promises as fs } from "node:fs";
import path from "node:path";
import { resolveInvoiceDir } from "./local-settings";

/**
 * User-chosen colours for grouping tags (LOCAL_MODE only).
 *
 * Tags without an entry keep their hashed default colour (see
 * src/app/library/tag-colors.ts). Stored as tag-colors.json inside
 * INVOICE_DIR so the choices travel with the folder, like tags.json.
 */

const FILE_NAME = "tag-colors.json";

/** tag name → colour key (validated against the palette by the API). */
export type TagColors = Record<string, string>;

let writeChain: Promise<unknown> = Promise.resolve();

function chained<T>(op: () => Promise<T>): Promise<T> {
  const p = writeChain.then(op);
  writeChain = p.catch(() => {});
  return p;
}

function file(): string {
  const dir = resolveInvoiceDir();
  if (!dir) throw new Error("No invoice folder configured yet.");
  return path.join(path.resolve(dir), FILE_NAME);
}

export async function readTagColors(): Promise<TagColors> {
  try {
    return JSON.parse(await fs.readFile(file(), "utf8")) as TagColors;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw err;
  }
}

/** Set a tag's colour, or reset it to the default with `color = null`. */
export async function setTagColor(name: string, color: string | null): Promise<TagColors> {
  return chained(async () => {
    const key = name.trim();
    if (!key) throw new Error("Tag name is required");
    const db = await readTagColors();
    if (color) db[key] = color;
    else delete db[key];
    const target = file();
    await fs.mkdir(path.dirname(target), { recursive: true });
    const tmp = `${target}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmp, target);
    return db;
  });
}
