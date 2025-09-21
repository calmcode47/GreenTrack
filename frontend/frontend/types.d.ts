// Global type declarations for the project

// React JSX types
declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}

// Declare modules for any imports that TypeScript can't find
declare module 'react' {
  import React from 'react';
  export = React;
}

declare module 'next/navigation' {
  export const useRouter: () => {
    push: (url: string) => void;
    replace: (url: string) => void;
    back: () => void;
    forward: () => void;
  };
  export const useSearchParams: () => {
    get: (key: string) => string | null;
    getAll: (key: string) => string[];
    has: (key: string) => boolean;
    forEach: (callback: (value: string, key: string) => void) => void;
  };
}

declare module 'next/link' {
  import { ComponentProps, ReactElement } from 'react';
  export default function Link(props: {
    href: string;
    as?: string;
    replace?: boolean;
    scroll?: boolean;
    shallow?: boolean;
    passHref?: boolean;
    prefetch?: boolean;
    locale?: string | false;
    className?: string;
    children: ReactElement | string;
    [key: string]: any;
  }): ReactElement;
}