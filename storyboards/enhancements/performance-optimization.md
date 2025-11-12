# Performance Optimization Guide

Comprehensive performance optimization strategies for Contractor Match mobile app.

## Table of Contents
1. [Overview](#overview)
2. [Performance Goals](#performance-goals)
3. [Image Optimization](#image-optimization)
4. [Code Splitting](#code-splitting)
5. [Lazy Loading](#lazy-loading)
6. [Asset Optimization](#asset-optimization)
7. [Service Worker & Offline](#service-worker--offline)
8. [Critical Rendering Path](#critical-rendering-path)
9. [Network Optimization](#network-optimization)
10. [Runtime Performance](#runtime-performance)
11. [Performance Monitoring](#performance-monitoring)
12. [Implementation Checklist](#implementation-checklist)

---

## Overview

This guide provides actionable performance optimizations to achieve:
- **First Contentful Paint (FCP)** < 1.8s on 3G
- **Largest Contentful Paint (LCP)** < 2.5s
- **Time to Interactive (TTI)** < 3.8s on mobile
- **Cumulative Layout Shift (CLS)** < 0.1
- **First Input Delay (FID)** < 100ms

**Performance Budget:**
- Initial page load: < 500KB (compressed)
- Total page weight: < 2MB
- JavaScript bundle: < 300KB (compressed)
- CSS bundle: < 100KB (compressed)
- Images: < 1MB total per screen

---

## Performance Goals

### Core Web Vitals Targets

| Metric | Good | Needs Improvement | Poor | Our Target |
|--------|------|-------------------|------|------------|
| **LCP** | ≤ 2.5s | 2.5s - 4.0s | > 4.0s | **< 2.0s** |
| **FID** | ≤ 100ms | 100ms - 300ms | > 300ms | **< 75ms** |
| **CLS** | ≤ 0.1 | 0.1 - 0.25 | > 0.25 | **< 0.05** |

### Loading Performance Targets

- **FCP**: < 1.8s (first content visible)
- **SI (Speed Index)**: < 3.0s (visual completeness)
- **TTI**: < 3.8s (fully interactive)
- **TBT (Total Blocking Time)**: < 200ms (main thread availability)

### Network Performance Targets

- **3G Connection** (1.6 Mbps down, 0.768 Mbps up, 300ms RTT):
  - Initial load: < 3.0s
  - Subsequent loads (cached): < 1.0s

- **4G Connection** (9 Mbps down, 9 Mbps up, 170ms RTT):
  - Initial load: < 1.5s
  - Subsequent loads: < 0.5s

- **WiFi**:
  - Initial load: < 1.0s
  - Subsequent loads: < 0.3s

---

## Image Optimization

### 1. Image Format Selection

**Use modern formats with fallbacks:**

```html
<picture>
  <!-- WebP for modern browsers (30-50% smaller than JPEG) -->
  <source type="image/webp" srcset="contractor-logo.webp">

  <!-- AVIF for cutting-edge browsers (50% smaller than JPEG) -->
  <source type="image/avif" srcset="contractor-logo.avif">

  <!-- JPEG fallback -->
  <img src="contractor-logo.jpg" alt="Contractor Logo" loading="lazy">
</picture>
```

**Format Guidelines:**
- **Photos/gradients**: WebP (or JPEG fallback)
- **Logos/icons**: SVG (scalable, tiny file size)
- **Screenshots**: WebP with PNG fallback
- **Hero images**: AVIF → WebP → JPEG

### 2. Responsive Images

**Serve appropriate sizes per breakpoint:**

```html
<img
  src="contractor-400.jpg"
  srcset="
    contractor-200.jpg 200w,
    contractor-400.jpg 400w,
    contractor-800.jpg 800w,
    contractor-1200.jpg 1200w
  "
  sizes="
    (max-width: 767px) 200px,
    (max-width: 1023px) 400px,
    800px
  "
  alt="Contractor"
  loading="lazy"
  decoding="async"
>
```

**Retina Support:**

```html
<img
  src="logo.png"
  srcset="logo.png 1x, logo@2x.png 2x, logo@3x.png 3x"
  alt="Logo"
>
```

### 3. Lazy Loading

**Native lazy loading for below-the-fold images:**

```html
<!-- Above the fold: eager loading -->
<img src="hero.jpg" alt="Hero" loading="eager">

<!-- Below the fold: lazy loading -->
<img src="contractor.jpg" alt="Contractor" loading="lazy">
```

**JavaScript-based progressive loading:**

```javascript
// Progressive image loading: low-quality placeholder → high-quality
function loadProgressiveImage(img, lowQualitySrc, highQualitySrc) {
  // Load low-quality placeholder first (< 5KB)
  const placeholder = new Image();
  placeholder.src = lowQualitySrc;

  placeholder.onload = () => {
    img.src = lowQualitySrc;
    img.classList.add('loaded-placeholder');
  };

  // Load high-quality image in background
  const fullImage = new Image();
  fullImage.src = highQualitySrc;

  fullImage.onload = () => {
    img.src = highQualitySrc;
    img.classList.add('loaded-full');
  };
}
```

**CSS for blur-up effect:**

```css
img {
  transition: filter 300ms ease;
}

img.loaded-placeholder {
  filter: blur(5px);
}

img.loaded-full {
  filter: blur(0);
}
```

### 4. Image Compression

**Recommended compression settings:**

- **JPEG**: 75-85% quality (use tools like ImageOptim, TinyJPG)
- **PNG**: Use pngquant or ImageOptim for lossy compression
- **WebP**: 80% quality (similar visual quality to JPEG 90%)
- **SVG**: Minify with SVGO

**Build-time optimization script:**

```bash
#!/bin/bash
# optimize-images.sh

# Install dependencies: brew install imagemagick pngquant webp

# JPEG optimization
for img in assets/**/*.jpg; do
  convert "$img" -quality 80 -strip "$img"
done

# PNG optimization
for img in assets/**/*.png; do
  pngquant --quality=65-80 --ext .png --force "$img"
done

# Generate WebP versions
for img in assets/**/*.{jpg,png}; do
  cwebp -q 80 "$img" -o "${img%.*}.webp"
done

echo "✅ Image optimization complete"
```

### 5. Image Dimensions

**Always specify width and height to prevent CLS:**

```html
<!-- Good: Prevents layout shift -->
<img src="contractor.jpg" alt="Contractor" width="400" height="300" loading="lazy">

<!-- Better: Responsive with aspect ratio -->
<img
  src="contractor.jpg"
  alt="Contractor"
  width="400"
  height="300"
  style="aspect-ratio: 4/3; width: 100%; height: auto;"
  loading="lazy"
>
```

**CSS aspect ratio boxes:**

```css
.image-container {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9; /* Modern browsers */
}

/* Fallback for older browsers */
@supports not (aspect-ratio: 16 / 9) {
  .image-container::before {
    content: '';
    display: block;
    padding-top: 56.25%; /* 9/16 = 0.5625 */
  }
}

.image-container img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

---

## Code Splitting

### 1. Route-Based Code Splitting

**Split code by screen/route:**

```javascript
// Dynamic imports for route-based splitting

// screens/index.js
export const screens = {
  splash: () => import('./splash.js'),
  permissions: () => import('./permissions.js'),
  cameraCapture: () => import('./camera-capture.js'),
  scanning: () => import('./scanning.js'),
  parseReview: () => import('./parse-review.js'),
  contractorProfile: () => import('./contractor-profile.js'),
  homeFeed: () => import('./home-feed.js'),
  postJob: () => import('./post-job.js'),
  matchResults: () => import('./match-results.js'),
  messaging: () => import('./messaging.js'),
  checkout: () => import('./checkout.js'),
  settings: () => import('./settings.js')
};

// Router with dynamic loading
async function navigateToScreen(screenName) {
  // Show loading indicator
  showLoadingIndicator();

  try {
    const module = await screens[screenName]();
    module.init();
    hideLoadingIndicator();
  } catch (error) {
    console.error(`Failed to load screen: ${screenName}`, error);
    showErrorMessage('Failed to load screen');
  }
}
```

### 2. Component-Based Code Splitting

**Lazy load heavy components:**

```javascript
// Lazy load heavy libraries
const loadCameraModule = () => import('./camera-module.js');
const loadMapModule = () => import('./map-module.js');
const loadChartModule = () => import('./chart-module.js');

// Load only when needed
async function initCamera() {
  const cameraModule = await loadCameraModule();
  cameraModule.startCamera();
}

async function showMap(location) {
  const mapModule = await loadMapModule();
  mapModule.renderMap(location);
}
```

### 3. Vendor Code Splitting

**Separate vendor libraries from app code:**

```javascript
// webpack.config.js (if using webpack)
module.exports = {
  optimization: {
    splitChunks: {
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all'
        }
      }
    }
  }
};
```

**Manual vendor bundling:**

```html
<!-- Vendor bundle (cached across pages) -->
<script src="vendors.bundle.js" defer></script>

<!-- App bundle (changes more frequently) -->
<script src="app.bundle.js" defer></script>
```

---

## Lazy Loading

### 1. Intersection Observer for Components

**Lazy load components when they enter viewport:**

```javascript
// Generic component lazy loader
function lazyLoadComponent(element, loadCallback) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        loadCallback(element);
        observer.unobserve(element);
      }
    });
  }, {
    rootMargin: '50px' // Load 50px before entering viewport
  });

  observer.observe(element);
}

// Usage: Lazy load contractor cards
document.querySelectorAll('.contractor-card-lazy').forEach(card => {
  lazyLoadComponent(card, async (element) => {
    const contractorId = element.dataset.contractorId;
    const contractorData = await fetchContractorData(contractorId);
    renderContractorCard(element, contractorData);
  });
});
```

### 2. Lazy Load Third-Party Scripts

**Defer non-critical third-party scripts:**

```javascript
// Load analytics only after page is interactive
function loadAnalytics() {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      const script = document.createElement('script');
      script.src = 'https://analytics.example.com/script.js';
      script.async = true;
      document.head.appendChild(script);
    });
  } else {
    setTimeout(() => {
      const script = document.createElement('script');
      script.src = 'https://analytics.example.com/script.js';
      script.async = true;
      document.head.appendChild(script);
    }, 2000);
  }
}

// Load after page load
window.addEventListener('load', loadAnalytics);
```

### 3. Lazy Load CSS

**Load non-critical CSS asynchronously:**

```html
<!-- Critical CSS inlined in <head> -->
<style>
  /* Critical above-the-fold styles */
  body { margin: 0; font-family: Inter, sans-serif; }
  .container { padding: 12px; }
</style>

<!-- Non-critical CSS loaded asynchronously -->
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="styles.css"></noscript>
```

**JavaScript-based CSS loading:**

```javascript
function loadCSS(href) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

// Load enhancement styles after initial render
window.addEventListener('load', () => {
  loadCSS('enhancements/animations.css');
  loadCSS('enhancements/responsive-refinement.css');
});
```

### 4. Lazy Load Fonts

**Font loading strategy:**

```css
/* System font stack as fallback */
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Web font with font-display: swap */
@font-face {
  font-family: 'Inter';
  src: url('Inter-Regular.woff2') format('woff2');
  font-display: swap; /* Show fallback immediately, swap when loaded */
  font-weight: 400;
}
```

**Preload critical fonts:**

```html
<link rel="preload" href="Inter-Regular.woff2" as="font" type="font/woff2" crossorigin>
```

---

## Asset Optimization

### 1. Minification

**HTML Minification:**
```bash
# Using html-minifier
html-minifier --collapse-whitespace --remove-comments --minify-js --minify-css input.html -o output.html
```

**CSS Minification:**
```bash
# Using cssnano (via postcss)
postcss styles.css --use cssnano -o styles.min.css
```

**JavaScript Minification:**
```bash
# Using terser
terser app.js --compress --mangle -o app.min.js
```

### 2. Compression (Gzip/Brotli)

**Server configuration for compression:**

**Apache (.htaccess):**
```apache
<IfModule mod_deflate.c>
  # Compress HTML, CSS, JavaScript, Text, XML
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css
  AddOutputFilterByType DEFLATE application/javascript application/json
  AddOutputFilterByType DEFLATE image/svg+xml
</IfModule>
```

**Nginx:**
```nginx
gzip on;
gzip_types text/html text/css application/javascript application/json image/svg+xml;
gzip_min_length 1000;
gzip_comp_level 6;

# Brotli (if module installed)
brotli on;
brotli_types text/html text/css application/javascript application/json;
brotli_comp_level 6;
```

**Expected compression ratios:**
- HTML: 60-70% reduction
- CSS: 70-80% reduction
- JavaScript: 60-70% reduction
- JSON: 80-90% reduction

### 3. Remove Unused CSS

**PurgeCSS to remove unused styles:**

```javascript
// purgecss.config.js
module.exports = {
  content: ['./index.html', './screens/**/*.html', './scripts/**/*.js'],
  css: ['./styles.css'],
  safelist: ['active', 'visible', 'error', 'loading']
};
```

```bash
# Run PurgeCSS
purgecss --config ./purgecss.config.js --output ./dist/
```

**Manual identification:**

```bash
# Use Chrome DevTools Coverage tool
# 1. Open DevTools → More Tools → Coverage
# 2. Click record button
# 3. Navigate through all screens
# 4. Review unused CSS percentage
```

### 4. Tree Shaking

**Remove unused JavaScript:**

```javascript
// Use ES6 modules for tree shaking
// good.js
export function usedFunction() { /* ... */ }
export function unusedFunction() { /* ... */ }

// app.js
import { usedFunction } from './good.js'; // Only usedFunction bundled
```

**Webpack tree shaking:**
```javascript
// webpack.config.js
module.exports = {
  mode: 'production', // Enables tree shaking
  optimization: {
    usedExports: true,
    minimize: true
  }
};
```

---

## Service Worker & Offline

### 1. Service Worker Implementation

**service-worker.js:**

```javascript
const CACHE_NAME = 'contractor-match-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/design-tokens.json',
  '/assets/logo.svg'
];

// Install event: Cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Caching app shell');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate event: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch event: Serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Return cached version or fetch from network
      return response || fetch(event.request).then((fetchResponse) => {
        // Cache successful responses
        if (fetchResponse.ok) {
          const responseToCache = fetchResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return fetchResponse;
      });
    }).catch(() => {
      // Return offline fallback page
      if (event.request.mode === 'navigate') {
        return caches.match('/offline.html');
      }
    })
  );
});
```

### 2. Service Worker Registration

**app.js:**

```javascript
// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then((registration) => {
        console.log('Service Worker registered:', registration.scope);
      })
      .catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
  });
}
```

### 3. Caching Strategies

**Network First (for API calls):**
```javascript
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
          return response;
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
  }
});
```

**Cache First (for static assets):**
```javascript
self.addEventListener('fetch', (event) => {
  if (event.request.url.match(/\.(css|js|png|jpg|svg)$/)) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
});
```

### 4. Background Sync

**Queue API requests when offline:**

```javascript
// Register background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-contractor-data') {
    event.waitUntil(syncContractorData());
  }
});

async function syncContractorData() {
  const queue = await getQueuedRequests();

  for (const request of queue) {
    try {
      await fetch(request.url, request.options);
      removeFromQueue(request.id);
    } catch (error) {
      console.error('Sync failed:', error);
    }
  }
}
```

---

## Critical Rendering Path

### 1. Eliminate Render-Blocking Resources

**Load CSS asynchronously:**
```html
<!-- Critical CSS inline -->
<style>
  /* Inline critical above-the-fold CSS here */
  body { margin: 0; font-family: Inter, sans-serif; }
</style>

<!-- Non-critical CSS async -->
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="styles.css"></noscript>
```

**Defer JavaScript:**
```html
<!-- Defer non-critical JavaScript -->
<script src="app.js" defer></script>

<!-- Async for independent scripts -->
<script src="analytics.js" async></script>
```

### 2. Resource Hints

**Preconnect to external domains:**
```html
<link rel="preconnect" href="https://api.contractormatch.com">
<link rel="dns-prefetch" href="https://cdn.example.com">
```

**Preload critical resources:**
```html
<link rel="preload" href="hero-image.webp" as="image">
<link rel="preload" href="Inter-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="app.js" as="script">
```

**Prefetch next-page resources:**
```html
<!-- User likely to navigate to these pages -->
<link rel="prefetch" href="contractor-profile.html">
<link rel="prefetch" href="post-job.html">
```

### 3. Critical CSS Extraction

**Extract and inline above-the-fold CSS:**

```bash
# Using critical (npm package)
critical index.html --base . --inline --minify > index-optimized.html
```

**Result:**
```html
<head>
  <style>
    /* Inlined critical CSS (above-the-fold only) */
    body { margin: 0; }
    .header { height: 60px; }
    .hero { min-height: 400px; }
  </style>

  <!-- Full CSS loaded asynchronously -->
  <link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
</head>
```

---

## Network Optimization

### 1. HTTP/2 Push

**Server push for critical resources:**

```
Link: </styles.css>; rel=preload; as=style
Link: </app.js>; rel=preload; as=script
Link: </logo.svg>; rel=preload; as=image
```

### 2. CDN Configuration

**Cache-Control headers:**

```
# Static assets (1 year)
Cache-Control: public, max-age=31536000, immutable

# HTML (no cache, revalidate)
Cache-Control: no-cache, must-revalidate

# API responses (5 minutes)
Cache-Control: public, max-age=300
```

### 3. Resource Prioritization

**Fetch Priority API:**

```html
<!-- High priority: Critical resources -->
<link rel="preload" href="hero-image.webp" as="image" fetchpriority="high">

<!-- Low priority: Below-the-fold images -->
<img src="contractor.jpg" loading="lazy" fetchpriority="low">
```

### 4. Reduce Request Count

**Combine small assets:**
```css
/* Inline small SVG icons as data URIs */
.icon-phone {
  background-image: url('data:image/svg+xml,<svg>...</svg>');
}
```

**Use CSS sprites for icons:**
```css
.icon {
  background-image: url('icons-sprite.png');
  background-size: 200px 200px;
}

.icon-phone { background-position: 0 0; }
.icon-email { background-position: -24px 0; }
.icon-web { background-position: -48px 0; }
```

---

## Runtime Performance

### 1. JavaScript Performance

**Avoid long tasks (> 50ms):**

```javascript
// Bad: Blocking operation
function processLargeList(items) {
  items.forEach(item => {
    // Heavy processing
  });
}

// Good: Break into chunks with requestIdleCallback
function processLargeListAsync(items, callback) {
  const chunks = chunkArray(items, 100);
  let index = 0;

  function processChunk() {
    const chunk = chunks[index++];

    chunk.forEach(item => {
      // Heavy processing
    });

    if (index < chunks.length) {
      requestIdleCallback(processChunk);
    } else {
      callback();
    }
  }

  requestIdleCallback(processChunk);
}
```

**Debounce expensive operations:**

```javascript
// Debounce search input
const searchInput = document.getElementById('search');
const debouncedSearch = debounce((query) => {
  performSearch(query);
}, 300);

searchInput.addEventListener('input', (e) => {
  debouncedSearch(e.target.value);
});
```

### 2. Avoid Layout Thrashing

**Batch DOM reads and writes:**

```javascript
// Bad: Causes layout thrashing
elements.forEach(el => {
  const width = el.offsetWidth; // Read
  el.style.width = width * 2 + 'px'; // Write
});

// Good: Batch reads, then batch writes
const widths = elements.map(el => el.offsetWidth); // All reads
elements.forEach((el, i) => {
  el.style.width = widths[i] * 2 + 'px'; // All writes
});
```

**Use transform and opacity for animations:**

```css
/* Good: GPU-accelerated */
.element {
  transform: translateX(100px);
  opacity: 0.5;
}

/* Bad: Causes reflow/repaint */
.element {
  left: 100px;
  visibility: hidden;
}
```

### 3. Web Workers for Heavy Computation

**Offload processing to worker thread:**

```javascript
// worker.js
self.addEventListener('message', (e) => {
  const result = heavyComputation(e.data);
  self.postMessage(result);
});

// main.js
const worker = new Worker('worker.js');

worker.postMessage(largeDataset);

worker.addEventListener('message', (e) => {
  console.log('Result:', e.data);
});
```

### 4. Virtual Scrolling for Long Lists

**Render only visible items:**

```javascript
class VirtualScroller {
  constructor(container, items, rowHeight) {
    this.container = container;
    this.items = items;
    this.rowHeight = rowHeight;
    this.visibleCount = Math.ceil(container.clientHeight / rowHeight);

    this.render();
    container.addEventListener('scroll', () => this.render());
  }

  render() {
    const scrollTop = this.container.scrollTop;
    const startIndex = Math.floor(scrollTop / this.rowHeight);
    const endIndex = Math.min(startIndex + this.visibleCount, this.items.length);

    const visibleItems = this.items.slice(startIndex, endIndex);

    this.container.innerHTML = `
      <div style="height: ${this.items.length * this.rowHeight}px; position: relative;">
        ${visibleItems.map((item, i) => `
          <div style="position: absolute; top: ${(startIndex + i) * this.rowHeight}px; height: ${this.rowHeight}px;">
            ${item.content}
          </div>
        `).join('')}
      </div>
    `;
  }
}
```

---

## Performance Monitoring

### 1. Performance Metrics Collection

**Use Performance API:**

```javascript
// Measure page load performance
window.addEventListener('load', () => {
  const perfData = performance.getEntriesByType('navigation')[0];

  console.log('Performance Metrics:');
  console.log('DNS Lookup:', perfData.domainLookupEnd - perfData.domainLookupStart, 'ms');
  console.log('TCP Connection:', perfData.connectEnd - perfData.connectStart, 'ms');
  console.log('Request:', perfData.responseStart - perfData.requestStart, 'ms');
  console.log('Response:', perfData.responseEnd - perfData.responseStart, 'ms');
  console.log('DOM Processing:', perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart, 'ms');
  console.log('Total Load Time:', perfData.loadEventEnd - perfData.fetchStart, 'ms');

  // Send to analytics
  sendAnalytics({
    metric: 'page_load',
    value: perfData.loadEventEnd - perfData.fetchStart
  });
});
```

### 2. Core Web Vitals Measurement

**Measure LCP, FID, CLS:**

```javascript
// Using web-vitals library
import { getLCP, getFID, getCLS } from 'web-vitals';

getLCP((metric) => {
  console.log('LCP:', metric.value, 'ms');
  sendAnalytics({ metric: 'lcp', value: metric.value });
});

getFID((metric) => {
  console.log('FID:', metric.value, 'ms');
  sendAnalytics({ metric: 'fid', value: metric.value });
});

getCLS((metric) => {
  console.log('CLS:', metric.value);
  sendAnalytics({ metric: 'cls', value: metric.value });
});
```

**Manual CLS tracking:**

```javascript
let clsValue = 0;
let clsEntries = [];

const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (!entry.hadRecentInput) {
      clsValue += entry.value;
      clsEntries.push(entry);
    }
  }
});

observer.observe({ type: 'layout-shift', buffered: true });

// Report CLS before page unload
window.addEventListener('beforeunload', () => {
  console.log('Final CLS:', clsValue);
  sendAnalytics({ metric: 'cls', value: clsValue });
});
```

### 3. Real User Monitoring (RUM)

**Track real user performance:**

```javascript
// Collect and send performance data
function collectPerformanceMetrics() {
  const metrics = {
    url: window.location.href,
    userAgent: navigator.userAgent,
    connection: navigator.connection?.effectiveType || 'unknown',
    deviceMemory: navigator.deviceMemory || 'unknown',

    // Navigation timing
    ...getNavigationTiming(),

    // Core Web Vitals
    lcp: null, // Populated asynchronously
    fid: null,
    cls: null,

    // Resource timing
    resources: getResourceTiming(),

    // Custom marks
    customMarks: getCustomMarks()
  };

  sendToAnalytics(metrics);
}

function getNavigationTiming() {
  const perfData = performance.getEntriesByType('navigation')[0];

  return {
    dns: perfData.domainLookupEnd - perfData.domainLookupStart,
    tcp: perfData.connectEnd - perfData.connectStart,
    ttfb: perfData.responseStart - perfData.requestStart,
    download: perfData.responseEnd - perfData.responseStart,
    domInteractive: perfData.domInteractive,
    domComplete: perfData.domComplete,
    loadComplete: perfData.loadEventEnd
  };
}

function getResourceTiming() {
  const resources = performance.getEntriesByType('resource');

  return resources.map(r => ({
    name: r.name,
    type: r.initiatorType,
    size: r.transferSize,
    duration: r.duration
  }));
}
```

### 4. Performance Budgets

**Set and enforce performance budgets:**

```javascript
// performance-budget.json
{
  "budgets": [
    {
      "resourceType": "script",
      "budget": 300 // KB
    },
    {
      "resourceType": "stylesheet",
      "budget": 100
    },
    {
      "resourceType": "image",
      "budget": 1000
    },
    {
      "metric": "lcp",
      "budget": 2500 // ms
    },
    {
      "metric": "fcp",
      "budget": 1800
    },
    {
      "metric": "tti",
      "budget": 3800
    }
  ]
}
```

**Check budgets in CI:**

```bash
# Using Lighthouse CI
lighthouse-ci autorun --budget-path=performance-budget.json
```

---

## Implementation Checklist

### Images
- [ ] Convert photos to WebP/AVIF with JPEG fallback
- [ ] Implement responsive images with srcset and sizes
- [ ] Add lazy loading to below-the-fold images
- [ ] Specify width/height on all images
- [ ] Compress images (JPEG 75-85%, PNG lossless, SVG minified)
- [ ] Use progressive JPEG for large images
- [ ] Implement blur-up/low-quality placeholder technique

### Code
- [ ] Minify HTML, CSS, JavaScript
- [ ] Enable Gzip/Brotli compression
- [ ] Remove unused CSS (PurgeCSS)
- [ ] Tree-shake JavaScript
- [ ] Split code by route/component
- [ ] Separate vendor bundle from app bundle
- [ ] Defer non-critical JavaScript
- [ ] Use async for independent scripts

### Fonts
- [ ] Use font-display: swap
- [ ] Preload critical fonts
- [ ] Use system font stack as fallback
- [ ] Subset fonts to include only needed characters

### Critical Rendering Path
- [ ] Inline critical CSS
- [ ] Load non-critical CSS asynchronously
- [ ] Eliminate render-blocking resources
- [ ] Add preconnect for external domains
- [ ] Preload critical resources
- [ ] Prefetch likely next pages

### Service Worker
- [ ] Implement service worker
- [ ] Cache static assets (app shell)
- [ ] Use cache-first strategy for assets
- [ ] Use network-first strategy for API calls
- [ ] Add offline fallback page
- [ ] Implement background sync for offline actions

### Performance
- [ ] Lazy load third-party scripts
- [ ] Use IntersectionObserver for lazy loading
- [ ] Implement virtual scrolling for long lists
- [ ] Debounce expensive operations
- [ ] Avoid layout thrashing (batch DOM operations)
- [ ] Use transform/opacity for animations
- [ ] Offload heavy computation to Web Workers

### Monitoring
- [ ] Implement Performance API tracking
- [ ] Measure Core Web Vitals (LCP, FID, CLS)
- [ ] Set up Real User Monitoring (RUM)
- [ ] Define and enforce performance budgets
- [ ] Track resource timing
- [ ] Monitor custom performance marks

### Network
- [ ] Set appropriate cache headers
- [ ] Use HTTP/2 server push for critical resources
- [ ] Implement resource prioritization (fetchpriority)
- [ ] Reduce request count (combine/inline small assets)
- [ ] Use CDN for static assets

### Testing
- [ ] Test on real devices (3G, 4G, WiFi)
- [ ] Test on low-end mobile devices
- [ ] Run Lighthouse audits (target 90+ score)
- [ ] Use WebPageTest for detailed analysis
- [ ] Profile with Chrome DevTools Performance tab
- [ ] Test offline functionality

---

## Tools & Resources

### Performance Testing Tools
- **Lighthouse**: Automated audits (Chrome DevTools)
- **WebPageTest**: Real-world performance testing
- **PageSpeed Insights**: Google's performance analysis
- **Chrome DevTools**: Coverage, Performance, Network tabs

### Optimization Tools
- **ImageOptim**: Image compression (Mac)
- **TinyPNG/TinyJPG**: Lossy image compression
- **SVGO**: SVG optimization
- **PurgeCSS**: Remove unused CSS
- **Terser**: JavaScript minification
- **cssnano**: CSS minification

### Monitoring
- **web-vitals**: Core Web Vitals measurement library
- **Performance API**: Browser performance data
- **Google Analytics**: User experience tracking
- **Sentry**: Error and performance monitoring

---

## Conclusion

Implementing these performance optimizations will result in:

✅ **Faster load times**: < 2s initial load on 3G
✅ **Better user experience**: Smooth 60fps interactions
✅ **Higher engagement**: Users less likely to bounce
✅ **Improved SEO**: Better search rankings
✅ **Offline functionality**: Works without network
✅ **Lower data usage**: Reduced mobile data consumption

**Expected Performance Improvements:**
- **50-70% reduction** in initial page load time
- **60-80% reduction** in total page weight
- **30-50% improvement** in Time to Interactive
- **90+ Lighthouse score** (currently typical: 60-70)

**Next Steps:**
1. Implement image optimization first (biggest impact)
2. Add service worker for offline support
3. Optimize critical rendering path
4. Set up performance monitoring
5. Continuously test and iterate

---

*Last Updated: Phase 4, Task 4.6 - Performance Optimization*
*Ready for implementation and testing*
