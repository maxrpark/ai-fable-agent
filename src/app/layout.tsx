import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";
import { WEBSITE_URL, BASE_IMAGE } from "@/utils/const";

export const metadata: Metadata = {
  metadataBase: new URL(WEBSITE_URL),

  title: {
    default: "Capital Tales – Bedtime Market Allegories for Curious Minds",
    template: "%s | Capital Tales",
  },
  description:
    "Complex Wall Street debt, AI infrastructure, and crypto market mechanics reimagined as timeless, illustrated bedtime stories.",
  applicationName: "Capital Tales",
  keywords: [
    "Capital Tales",
    "market allegories",
    "financial bedtime stories",
    "Wall Street parables",
    "AI debt financing",
    "crypto market stories",
    "childrens stories about economics",
    "vintage storybook",
    "Beatrix Potter style",
    "financial literacy",
  ],
  authors: [{ name: "Maxi Ruti" }],
  creator: "Maxi Ruti",
  publisher: "Maxi Ruti",

  openGraph: {
    type: "website",
    title: "Capital Tales – Where Markets Become Bedtime Stories",
    description:
      "Wall Street cycles, AI infrastructure, and crypto mechanics translated into gentle, vintage three-chapter fables.",
    siteName: "Capital Tales",
    url: WEBSITE_URL,
    images: [
      {
        url: BASE_IMAGE,
        width: 2848,
        height: 1506,
        alt: "Capital Tales – Bedtime Stories on Modern Capital",
      },
    ],
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "Capital Tales – Financial Allegories for Curious Minds",
    description:
      "Complex market movements translated into gentle bedtime fables with timeless morals and real-world footnotes.",
    creator: "@maxiruti",
    images: [BASE_IMAGE],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en'>
      <body className='flex min-h-screen flex-col justify-between bg-[#f7f2e7] text-[#2c221e] antialiased selection:bg-[#e8dcbf]'>
        <Navbar />
        <div className='flex-1'>{children}</div>
        <Footer />
      </body>
    </html>
  );
}
