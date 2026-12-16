import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { BRAND_TOKENS } from "@/styles/brand-tokens";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: BRAND_TOKENS.tabTitle,
  description:
    "Homevilla Realty Pvt Ltd — Executive Owner Control Room for leads, staff accountability, site visits, exceptions, inventory and automated 7:30 PM IST reporting.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${cormorant.variable} h-full`}
    >
      <head>
        <meta name="color-scheme" content="dark light" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('hv-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);document.querySelector('meta[name="color-scheme"]').setAttribute('content',t);}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full antialiased selection:bg-[#D4AF37]/30 selection:text-inherit">
        {children}
      </body>
    </html>
  );
}
