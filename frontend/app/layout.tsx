'use client';

import { Inter } from "next/font/google";
import "./globals.css";
import EnhancedNavbar from "../components/Navbar";
import AnimatedFooter from "../components/Footer";
import ToastContainer from "../components/ToastContainer";
import WindowsDebugger from "../components/WindowsDebugger";
import CacheBuster from "../components/CacheBuster";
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
        
        {/* Aggressive cache prevention for cross-device UI sync */}
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate, max-age=0, s-maxage=0" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="-1" />
        <meta name="cache-control" content="no-cache" />
        <meta name="expires" content="0" />
        <meta name="pragma" content="no-cache" />
        
        {/* Version control for cache busting */}
        <meta name="version" content={Date.now().toString()} />
        <meta name="build-time" content={new Date().toISOString()} />
        <meta httpEquiv="Last-Modified" content={new Date().toUTCString()} />
        <meta name="robots" content="noarchive" />
        
        {/* Cache busting script */}
        <script dangerouslySetInnerHTML={{
          __html: `
            // Clear browser caches on load
            if ('caches' in window) {
              caches.keys().then(function(names) {
                for (let name of names) caches.delete(name);
              });
            }
            
            // Force reload if page was cached
            window.addEventListener('pageshow', function(event) {
              if (event.persisted || (window.performance && window.performance.navigation.type === 2)) {
                window.location.reload(true);
              }
            });
            
            // Disable back/forward cache
            window.addEventListener('beforeunload', function() {
              // Dummy operation to prevent bfcache
            });
          `
        }} />
      </head>
      <body className={inter.className}>
        <CacheBuster />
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
