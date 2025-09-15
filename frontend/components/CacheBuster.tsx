'use client';

import { useEffect } from 'react';

export default function CacheBuster() {
  useEffect(() => {
    // Generate timestamp for cache busting
    const timestamp = Date.now();
    const buildId = process.env.NEXT_PUBLIC_CACHE_BUST || timestamp.toString();
    
    // Add cache buster to current URL if not already present
    const url = new URL(window.location.href);
    if (!url.searchParams.has('v') || url.searchParams.get('v') !== buildId) {
      url.searchParams.set('v', buildId);
      url.searchParams.set('t', timestamp.toString());
      
      // Replace current URL without triggering a full page reload
      window.history.replaceState({}, '', url.toString());
    }
    
    // Force refresh of all stylesheets and scripts
    const links = document.querySelectorAll('link[rel="stylesheet"]');
    links.forEach((link: Element) => {
      const linkElement = link as HTMLLinkElement;
      if (linkElement.href) {
        const url = new URL(linkElement.href);
        url.searchParams.set('v', buildId);
        linkElement.href = url.toString();
      }
    });
    
    // Add cache buster to dynamic imports
    if (typeof window !== 'undefined') {
      const originalFetch = window.fetch;
      window.fetch = function(input: RequestInfo | URL, init?: RequestInit) {
        if (typeof input === 'string' && input.includes('/_next/')) {
          const url = new URL(input, window.location.origin);
          url.searchParams.set('v', buildId);
          input = url.toString();
        }
        return originalFetch.call(this, input, init);
      };
    }
    
    // Clear localStorage cache indicators
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('next-') || key.startsWith('cache-')) {
          localStorage.removeItem(key);
        }
      });
    } catch (e) {
      // Ignore localStorage errors
    }
    
    console.log(`🔄 Cache Buster Active - Build ID: ${buildId}`);
    
    // Add visual indicator for debugging
    if (process.env.NODE_ENV === 'development') {
      const indicator = document.createElement('div');
      indicator.id = 'cache-buster-indicator';
      indicator.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: #10B981;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 10px;
        z-index: 9999;
        font-family: monospace;
      `;
      indicator.textContent = `Fresh v${buildId.slice(-6)}`;
      document.body.appendChild(indicator);
      
      // Remove after 3 seconds
      setTimeout(() => {
        const el = document.getElementById('cache-buster-indicator');
        if (el) el.remove();
      }, 3000);
    }
    
  }, []);

  return null; // This component doesn't render anything
}