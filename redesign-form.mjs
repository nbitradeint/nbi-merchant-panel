import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const file = process.argv[2];
if (!file || !existsSync(file)) {
  console.error("Usage: node redesign-form.mjs <path to product-form.tsx>");
  process.exit(1);
}
if (!existsSync(join(dirname(file), "product-form-ui.tsx"))) {
  console.error("Put product-form-ui.tsx in the same folder as your form first.");
  process.exit(1);
}

let code = readFileSync(file, "utf8");
if (code.includes("./product-form-ui")) {
  console.log("This file already has the new design.");
  process.exit(0);
}

function swap(find, replacement) {
  const next = code.replace(find, () => replacement);
  if (next === code) {
    console.error("Nothing was changed. Could not find: " + find);
    process.exit(1);
  }
  code = next;
}

const types = 'import type { IProduct, ProductSubmitPayload } from "../types";';
swap(types, types + '\nimport { actionBar, formSkin, FormSteps } from "./product-form-ui";');
swap('noValidate className="w-full space-y-5">', "noValidate className={formSkin}>");
swap(
  /\{\/\* Step Indicator \*\/\}[\s\S]*?(?=\{\/\* =+ STEP 1)/,
  "<FormSteps step={step} onSelect={(n) => (n === 1 ? setStep(1) : void goToStep2())} />\n\n      "
);
swap('<div className="flex justify-end gap-3">', "<div className={`${actionBar} justify-end`}>");
swap('<div className="flex justify-between gap-3">', "<div className={`${actionBar} justify-between`}>");

// colours to match the sidebar
code = code
  .replaceAll("accent-emerald-600", "accent-[#16a34a]")
  .replaceAll("border-emerald-200 bg-emerald-50", "border-[#1d4ed8]/20 bg-[#1d4ed8]/10")
  .replaceAll("text-emerald-700", "text-[#1d4ed8]");

copyFileSync(file, file + ".backup");
writeFileSync(file, code);
console.log("Done. Your old file is saved as " + file + ".backup");