/**
 * OptimizedImage Component
 * 
 * A performance-optimized image component with lazy loading, blur-up effect, and error handling.
 * 
 * Features:
 * - 🚀 Lazy loading with Intersection Observer
 * - ✨ Blur-up placeholder effect
 * - 🎯 Priority loading for above-fold images
 * - ⚠️ Graceful error handling with fallback
 * - 🔄 Loading spinner
 * - 📱 Responsive and accessible
 * 
 * Usage:
 * ```tsx
 * // Above-fold image (priority)
 * <OptimizedImage src={url} alt="Hero" priority={true} blur={true} />
 * 
 * // Below-fold image (lazy)
 * <OptimizedImage src={url} alt="Gallery" lazy={true} blur={true} />
 * 
 * // No optimizations
 * <OptimizedImage src={url} alt="Simple" lazy={false} blur={false} />
 * ```
 */

import React, { useState, useEffect, useRef } from 'react';

const ERROR_IMG_SRC =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==';

// Simple blur placeholder
const BLUR_PLACEHOLDER =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZjNmNGY2Ii8+PC9zdmc+';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  lazy?: boolean; // Enable lazy loading (default: true)
  blur?: boolean; // Enable blur-up effect (default: true)
  priority?: boolean; // Disable lazy loading for above-fold images
}

export function OptimizedImage({
  src,
  alt = '',
  lazy = true,
  blur = true,
  priority = false,
  className = '',
  style,
  ...rest
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(!lazy || priority);
  const [didError, setDidError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (priority || !lazy) {
      setIsInView(true);
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            if (observerRef.current && imgRef.current) {
              observerRef.current.unobserve(imgRef.current);
            }
          }
        });
      },
      {
        rootMargin: '50px', // Start loading 50px before entering viewport
        threshold: 0.01,
      }
    );

    if (imgRef.current) {
      observerRef.current.observe(imgRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [lazy, priority]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setDidError(true);
    setIsLoaded(true); // Consider error as "loaded" to remove blur
  };

  // Error state
  if (didError) {
    return (
      <div
        className={`inline-block bg-gray-100 text-center align-middle ${className}`}
        style={style}
      >
        <div className="flex items-center justify-center w-full h-full">
          <img
            src={ERROR_IMG_SRC}
            alt="Error loading image"
            {...rest}
            data-original-url={src}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative inline-block w-full h-full" style={style}>
      {/* Blur placeholder */}
      {blur && !isLoaded && (
        <img
          src={BLUR_PLACEHOLDER}
          alt=""
          className={`absolute inset-0 blur-sm ${className}`}
          style={style}
          aria-hidden="true"
        />
      )}

      {/* Main image */}
      <img
        ref={imgRef}
        src={isInView ? src : BLUR_PLACEHOLDER}
        alt={alt}
        className={`${
          blur && !isLoaded ? 'opacity-0' : 'opacity-100'
        } transition-opacity duration-300 ${className}`}
        style={style}
        onLoad={handleLoad}
        onError={handleError}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...rest}
      />

      {/* Loading spinner (optional) */}
      {!isLoaded && isInView && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50">
          <div className="w-8 h-8 border-3 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
}

// Export a preload function for critical images
export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
}