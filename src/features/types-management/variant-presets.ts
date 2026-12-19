export const ALLOWED_VARIANT_CODES = [
  // Shared
  "color",
  "pack_size",

  // Grocery & Food
  "weight",
  "volume",
  "flavor",
  "grade",

  // Fashion
  "size",
  "size_waist",
  "size_shoe",
  "length",
  "stitch_type",

  // Electronics
  "ram",
  "storage",
  "phone_model",
  "screen_size",
  "capacity",
  "wattage",
  "connector_type",
  "cable_length",
  "connectivity",
  "switch_type",
  "region_variant",
] as const;

export type VariantCode = (typeof ALLOWED_VARIANT_CODES)[number];

export interface VariantPreset {
  code: VariantCode;
  label: string;
  defaultValues: string[];
}

export const VARIANT_PRESETS: VariantPreset[] = [
  // Fashion
  { code: "size", label: "Size (Alpha)", defaultValues: ["S", "M", "L", "XL", "XXL"] },
  { code: "size_waist", label: "Waist Size (Numeric)", defaultValues: ["28", "30", "32", "34", "36", "38", "40", "42"] },
  { code: "size_shoe", label: "Footwear Size (EU/BD)", defaultValues: ["38", "39", "40", "41", "42", "43", "44", "45"] },
  { code: "color", label: "Color Family", defaultValues: ["Black", "Navy Blue", "Maroon", "Red", "Olive"] },
  { code: "stitch_type", label: "Stitching Option", defaultValues: ["Unstitched", "Semi-Stitched", "Stitched"] },
  { code: "length", label: "Length / Dimensions", defaultValues: ["52 Inch", "54 Inch", "56 Inch"] },

  // Food & Grocery
  { code: "weight", label: "Net Weight", defaultValues: ["100g", "250g", "500g", "1kg", "2kg", "5kg"] },
  { code: "volume", label: "Net Volume", defaultValues: ["250ml", "500ml", "1L", "2L", "5L"] },
  { code: "pack_size", label: "Pack / Piece Count", defaultValues: ["1 Pc", "4 Pcs", "6 Pcs", "12 Pcs"] },
  { code: "flavor", label: "Flavor / Taste", defaultValues: ["Original", "Chocolate", "Vanilla", "Strawberry", "Masala"] },
  { code: "grade", label: "Quality / Grade / Cut", defaultValues: ["Premium", "Medium", "Small", "Whole"] },

  // Electronics
  { code: "color", label: "Color", defaultValues: ["Titanium Black", "Silver", "Space Grey", "Midnight"] },
  { code: "ram", label: "RAM", defaultValues: ["4GB", "6GB", "8GB", "12GB", "16GB", "32GB"] },
  { code: "storage", label: "Internal Storage / SSD", defaultValues: ["64GB", "128GB", "256GB", "512GB", "1TB"] },
  { code: "screen_size", label: "Screen / Display Size", defaultValues: ["24 Inch", "27 Inch", "32 Inch", "43 Inch", "55 Inch"] },
  { code: "capacity", label: "Capacity / Power", defaultValues: ["1 Ton", "1.5 Ton", "10000mAh", "20000mAh"] },
  { code: "wattage", label: "Power / Wattage", defaultValues: ["20W", "33W", "45W", "65W", "100W"] },
  { code: "connector_type", label: "Connector / Interface", defaultValues: ["Type-C to Type-C", "Type-C to Lightning", "USB-A to Type-C"] },
  { code: "cable_length", label: "Cable Length", defaultValues: ["0.5m", "1m", "1.5m", "2m"] },
  { code: "connectivity", label: "Connectivity / Network", defaultValues: ["Wi-Fi Only", "Wi-Fi + Cellular (5G)", "Wired", "Bluetooth"] },
  { code: "switch_type", label: "Mechanical Switch", defaultValues: ["Red Switch (Linear)", "Blue Switch (Clicky)", "Brown Switch (Tactile)"] },
  { code: "region_variant", label: "Region / Edition", defaultValues: ["Official BD Warranty", "USA (LL/A)", "Global"] },
];

/**
 * Normalizes user input into clean database arrays.
 * Example: " s, m , xl, Xxl " -> ["S", "M", "XL", "XXL"]
 */
export function normalizeSuggestedValues(input: string): string[] {
  return Array.from(
    new Set(
      input
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v.length > 0)
        .map((v) => {
          // If 1-3 letters (like s, m, xl), uppercase them; otherwise preserve word casing
          return v.length <= 3 ? v.toUpperCase() : v.charAt(0).toUpperCase() + v.slice(1);
        })
    )
  );
}