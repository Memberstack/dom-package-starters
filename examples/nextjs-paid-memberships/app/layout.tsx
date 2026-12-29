import type { Metadata } from "next";
import { MemberstackProvider } from "@memberstack/server/next/client";
import { Nav } from "@/components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Margin Notes",
  description: "A weekly newsletter with a members-only archive. Built with Next.js and Memberstack.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Keeps the cookie the server reads in step with the member's login. */}
        <MemberstackProvider>
          <Nav />
          <main>{children}</main>
        </MemberstackProvider>
      </body>
    </html>
  );
}
