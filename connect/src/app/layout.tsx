import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { UserButton } from "@clerk/nextjs";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "X Clone",
  description: "X Clone with Next.js and MongoDB",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        {/* We set the background to black here so it covers the whole app */}
        <body className={`${inter.className} bg-black text-white`}>
            <span className="fixed z-100 top-5 right-5 sm:hidden">
                <UserButton afterSignOutUrl="/sign-in" />
            </span>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}