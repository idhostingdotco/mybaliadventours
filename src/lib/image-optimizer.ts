/**
 * Image optimization utilities for better performance
 */

export interface ImageOptimizationOptions {
  width?: number;
  quality?: number;
  format?: 'jpg' | 'webp' | 'auto';
}

/**
 * Optimize an image URL for faster loading
 * Works with Unsplash, Supabase Storage, and other CDN images
 */
export function optimizeImageUrl(
  url: string,
  options: ImageOptimizationOptions = {}
): string {
  if (!url) return url;

  const { width = 800, quality = 80, format = 'auto' } = options;

  // Optimize Unsplash images
  if (url.includes('unsplash.com')) {
    const urlObj = new URL(url);
    
    // Set optimal parameters for fast loading
    urlObj.searchParams.set('w', width.toString());
    urlObj.searchParams.set('q', quality.toString());
    urlObj.searchParams.set('fm', format);
    urlObj.searchParams.set('fit', 'crop');
    urlObj.searchParams.set('auto', 'format,compress');
    
    return urlObj.toString();
  }

  // Optimize Supabase Storage images
  if (url.includes('supabase.co/storage')) {
    // Supabase storage supports transformation parameters
    const urlObj = new URL(url);
    urlObj.searchParams.set('width', width.toString());
    urlObj.searchParams.set('quality', quality.toString());
    
    return urlObj.toString();
  }

  // For other URLs, return as-is
  return url;
}

/**
 * Generate responsive image srcset for different screen sizes
 */
export function generateSrcSet(url: string): string {
  if (!url) return '';

  const sizes = [400, 800, 1200, 1600];
  
  return sizes
    .map((size) => `${optimizeImageUrl(url, { width: size })} ${size}w`)
    .join(', ');
}

/**
 * Preload critical images for above-the-fold content
 */
export function preloadImage(url: string, priority: 'high' | 'low' = 'high'): void {
  if (!url || typeof window === 'undefined') return;

  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = optimizeImageUrl(url, { width: 1200, quality: 85 });
  link.fetchPriority = priority;
  
  document.head.appendChild(link);
}

/**
 * Create a tiny blur placeholder URL
 */
export function createBlurPlaceholder(url: string): string {
  if (!url) return '';

  // For Unsplash images, use their blur parameter
  if (url.includes('unsplash.com')) {
    const urlObj = new URL(url);
    urlObj.searchParams.set('w', '20');
    urlObj.searchParams.set('q', '1');
    urlObj.searchParams.set('blur', '50');
    return urlObj.toString();
  }

  // For other images, return a gray placeholder
  return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjZTVlN2ViIi8+PC9zdmc+';
}
