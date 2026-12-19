// "Dhaka Gadget House" -> "dhaka-gadget-house"
// Letters other than a-z and digits are dropped, so a Bangla-only name gives "" (the action adds a fallback).
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 170);