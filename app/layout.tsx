import type { Metadata } from "next";
import {DM_Sans} from "next/font/google";
import { AuthProvider } from "./context/AuthContext";

import "./globals.css";

const DM_SANS = DM_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  icons: {
    // icon: '/assets/images/favicon.ico'
  },
  title: "Refur",
  description: "Join our exclusive referral program and start earning now! Invite friends and earn rewards as they sign up and engage. Easy to use, secure, and rewarding. Sign up today to start benefiting from our special offers and promotions. Perfect for enhancing your network and earnings simultaneously",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/assets/images/favicon.ico"></link>
      </head>
      <body className={DM_SANS.className}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
