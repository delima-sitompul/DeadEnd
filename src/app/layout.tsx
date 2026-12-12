import type { Metadata } from "next";
import "./globals.css";

const description =
  "Upload a scholarship guidebook and get a plain-language summary in your language, every deadline and amount, a checklist, risky-term warnings and answers that quote the document.";

export const metadata: Metadata = {
  metadataBase: new URL("https://deadend-scholarship.vercel.app"),
  title: "DeadEnd: find the dead end in a scholarship guidebook",
  description,
  openGraph: {
    title: "DeadEnd: find the dead end before you sign",
    description,
    url: "/",
    siteName: "DeadEnd",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "DeadEnd: find the dead end before you sign", description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- App Router root layout applies to every page */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Literata:opsz,wght@7..72,400;7..72,600&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
