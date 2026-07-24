import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "Recipe Nutrition Tracker",
  description: "Track recipes, ingredients, and their nutrition breakdown.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
