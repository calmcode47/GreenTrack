'use client';

import { Inter } from "next/font/google";
import "./globals.css";
import "../styles/responsive.css";
import EnhancedNavbar from "../components/Navbar";
import AnimatedFooter from "../components/Footer";
import ToastContainer from "../components/ToastContainer";
import WindowsDebugger from "../components/WindowsDebugger";
import CacheBuster from "../components/CacheBuster";
import PerformanceMonitor from "../components/PerformanceOptimizer";
import * as React from 'react';
import { AuthProvider } from "../contexts/AuthContext";
import { ToastProvider } from "../contexts/ToastContext";

const inter = Inter({ subsets: ["latin"] });

// Metadata can't be used with 'use client' - moved to a separate file
// See: https://nextjs.org/docs/app/api-reference/functions/generate-metadata

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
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
        
        {/* Cross-platform viewport and compatibility */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="theme-color" content="#22c55e" />
        <meta name="msapplication-TileColor" content="#22c55e" />
        <meta name="msapplication-navbutton-color" content="#22c55e" />
        
        {/* Windows-specific meta tags */}
        <meta name="msapplication-starturl" content="/" />
        <meta name="application-name" content="GreenTrack" />
        <meta name="msapplication-tooltip" content="Eco-friendly Lifestyle & Carbon Footprint Tracker" />
        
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
        
        {/* Cross-platform initialization script */}
        <script dangerouslySetInnerHTML={{
          __html: `
            // Platform detection and optimization
            (function() {
              // Detect platform
              const isWindows = navigator.platform.indexOf('Win') > -1;
              const isMac = navigator.platform.indexOf('Mac') > -1;
              const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
              const isHighDPI = window.devicePixelRatio > 1;
              
              // Add platform classes to document
              const html = document.documentElement;
              if (isWindows) html.classList.add('platform-windows');
              if (isMac) html.classList.add('platform-mac');
              if (isTouch) html.classList.add('touch-device');
              if (isHighDPI) html.classList.add('high-dpi');
              
              // Windows-specific optimizations
              if (isWindows) {
                // Set Windows font stack
                document.body.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
                
                // Optimize scrolling for Windows
                document.body.style.scrollBehavior = 'smooth';
                
                // Windows-specific CSS variables
                html.style.setProperty('--windows-accent', '#0078d4');
                html.style.setProperty('--windows-font', "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif");
              }
              
              // macOS-specific optimizations
              if (isMac) {
                document.body.style.fontFamily = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif";
                html.style.setProperty('--mac-font', "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif");
              }
              
              // Touch device optimizations
              if (isTouch) {
                html.style.setProperty('--touch-target-size', '44px');
              }
              
              // High DPI optimizations
              if (isHighDPI) {
                html.style.setProperty('--pixel-ratio', window.devicePixelRatio);
              }
              
              // Animation performance optimization
              const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              if (prefersReducedMotion) {
                html.classList.add('reduced-motion');
              }
              
              // Dark mode detection
              const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              if (prefersDark) {
                html.classList.add('dark-mode-preferred');
              }
            })();
            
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
        {/* <CacheBuster /> - Temporarily disabled to fix auth issues */}
        <PerformanceMonitor>
          {/* PerformanceMonitor children wrapper */}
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
        </PerformanceMonitor>
      </body>
    </html>
  );
}