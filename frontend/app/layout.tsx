'use client';

import { Inter } from "next/font/google";
import "./globals.css";
import EnhancedNavbar from "../components/Navbar";
import AnimatedFooter from "../components/Footer";
import ToastContainer from "../components/ToastContainer";
import WindowsDebugger from "../components/WindowsDebugger";
import * as React from 'react';
import { AuthProvider } from "../contexts/AuthContext";
import { ToastProvider } from "../contexts/ToastContext";

const { useEffect, useState } = React;

const inter = Inter({ subsets: ["latin"] });

// Metadata can't be used with 'use client' - moved to a separate file
// See: https://nextjs.org/docs/app/api-reference/functions/generate-metadata

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Only render children when component is mounted on the client
  if (!isMounted) {
    return (
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <div>Loading...</div>
        </body>
      </html>
    );
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>GreenTrack</title>
        <meta name="description" content="Eco-friendly Lifestyle & Carbon Footprint Tracker" />
      </head>
      <body className={inter.className}>
        <ToastProvider>
          <AuthProvider>
            <EnhancedNavbar />
            <div className="pt-20">
              {children}
            </div>
            <ToastContainer />
            {process.env.NODE_ENV === 'development' && <WindowsDebugger />}
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
