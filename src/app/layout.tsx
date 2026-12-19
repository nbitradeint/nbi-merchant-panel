import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import "@/components/editor/style.css";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: {
    default: "NBIBD Admin",
    template: "%s | NBIBD Admin",
  },
  description: "Manage your NBIBD marketplace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={cn("font-sans", geist.variable)}><body>{children}</body></html>;
}
