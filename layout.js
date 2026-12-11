import "./globals.css";
import { LEAGUE_NAME } from "@/lib/league";
import Nav from "./Nav";

export const metadata = { title: LEAGUE_NAME, description: "Live standings" };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#0b0f17" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}<Nav /></body>
    </html>
  );
}
