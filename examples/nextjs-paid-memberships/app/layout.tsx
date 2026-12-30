import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import { MemberstackProvider } from "@memberstack/server/next/client";
import { Nav } from "@/components/nav";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: { default: "Margin Notes", template: "%s | Margin Notes" },
  description: "A weekly newsletter with a members-only archive. Built with Next.js and Memberstack.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        {/* Keeps the cookie the server reads in step with the member's login. */}
        <MemberstackProvider>
          <a href="#content" className="skip">
            Skip to content
          </a>
          <Nav />
          <main id="content">{children}</main>
          <footer className="footer">
            <span>Margin Notes is a demo newsletter.</span>
            <a href="https://github.com/Memberstack/dom-package-starters/tree/main/examples/nextjs-paid-memberships">
              View the source
            </a>
          </footer>
        </MemberstackProvider>
      </body>
    </html>
  );
}
