import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Financial Fables",
  description:
    "Complex Wall Street debt, AI infrastructure, and crypto market mechanics reimagined as bedtime tales.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en'>
      <body className='min-h-screen bg-[#f7f2e7] text-[#2c221e] antialiased flex flex-col justify-between'>
        <Navbar />
        <div className='flex-1'>{children}</div>
        <Footer />
      </body>
    </html>
  );
}
