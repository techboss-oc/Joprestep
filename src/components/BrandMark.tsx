import React, { useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

interface LogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

/**
 * JOPRESTEP HOTELS LIMITED architectural staircase emblem & wordmark.
 */
export function JoprestepLogo({ variant = 'dark', compact = false, className = '' }: LogoProps) {
  const textColor = variant === 'light' ? 'text-[#FCFBF8]' : 'text-[#081224]';
  const subColor = variant === 'light' ? 'text-[#DFC388]' : 'text-[#A68545]';
  const frameStroke = variant === 'light' ? '#C5A25D' : '#081224';

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="36" height="36" stroke={frameStroke} strokeWidth="1.25" />
        <path
          d="M9 30H15V24H21V18H27V12H32"
          stroke="#C5A25D"
          strokeWidth="2.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M15 30H31V27"
          stroke={frameStroke}
          strokeWidth="1.1"
          strokeOpacity="0.45"
        />
        <circle cx="31.5" cy="8.5" r="1.5" fill="#C5A25D" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-serif text-lg sm:text-xl font-semibold tracking-[0.16em] ${textColor}`}>
          JOPRESTEP
        </span>
        {!compact && (
          <span className={`text-[9px] font-medium tracking-[0.28em] mt-0.5 ${subColor}`}>
            HOTELS LIMITED
          </span>
        )}
      </span>
    </span>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#C5A25D] origin-left z-50 pointer-events-none no-print"
      aria-hidden="true"
    />
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#081224] via-[#0F1F3D] to-[#182E54] text-[#DFC388] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg width="32" height="32" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="mb-3 opacity-80">
          <rect x="2" y="2" width="36" height="36" stroke="#C5A25D" strokeWidth="1.2" />
          <path d="M9 30H15V24H21V18H27V12H32" stroke="#C5A25D" strokeWidth="2" />
        </svg>
        <span className="font-serif text-base tracking-wide text-[#FCFBF8]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#081224] text-[#FCFBF8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#C5A25D]/30 bg-[#0F1F3D] p-8 text-center">
            <JoprestepLogo variant="light" className="justify-center mb-6" />
            <h1 className="font-serif text-2xl mb-3">Something interrupted your experience</h1>
            <p className="text-sm text-slate-300 mb-6 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#C5A25D] text-[#081224] text-sm font-semibold hover:bg-[#D5B679] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
