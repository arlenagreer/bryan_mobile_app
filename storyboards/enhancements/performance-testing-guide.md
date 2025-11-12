# Performance Testing Guide

Complete guide for testing and validating performance optimizations across all screens and devices.

## Quick Reference

**Core Web Vitals Targets**:
- LCP (Largest Contentful Paint): < 2.0s
- FID (First Input Delay): < 75ms
- CLS (Cumulative Layout Shift): < 0.05

**Network Performance Targets**:
- 3G: < 3.0s initial load
- 4G: < 1.5s initial load
- WiFi: < 1.0s initial load

**Performance Budget**:
- Initial page load: < 500KB (compressed)
- JavaScript bundle: < 300KB (compressed)
- CSS bundle: < 100KB (compressed)
- Images: < 1MB total per screen

---

## Table of Contents

1. [Testing Tools](#testing-tools)
2. [Manual Performance Testing](#manual-performance-testing)
3. [Automated Performance Testing](#automated-performance-testing)
4. [Core Web Vitals Testing](#core-web-vitals-testing)
5. [Network Performance Testing](#network-performance-testing)
6. [Real User Monitoring (RUM)](#real-user-monitoring-rum)
7. [Performance Debugging](#performance-debugging)
8. [Screen-by-Screen Performance Checklist](#screen-by-screen-performance-checklist)
9. [Continuous Performance Monitoring](#continuous-performance-monitoring)

---

## Testing Tools

### Browser DevTools

**Chrome DevTools**:
- **Performance Tab**: Record performance timeline, identify bottlenecks
- **Network Tab**: Monitor resource loading, identify slow requests
- **Coverage Tab**: Find unused CSS and JavaScript
- **Lighthouse**: Automated performance audits

**Firefox DevTools**:
- **Performance Tab**: Similar to Chrome, with different visualizations
- **Network Tab**: Detailed request waterfall

**Safari Web Inspector**:
- **Timelines**: Performance profiling for iOS devices
- **Network**: Resource loading analysis

### Online Testing Tools

**PageSpeed Insights** (Google):
```
https://pagespeed.web.dev/
```
- Core Web Vitals measurement
- Field data from real users
- Optimization suggestions

**WebPageTest**:
```
https://www.webpagetest.org/
```
- Multi-location testing
- Different devices and connections
- Detailed waterfall charts
- Filmstrip view

**GTmetrix**:
```
https://gtmetrix.com/
```
- Performance scores
- Optimization recommendations
- Historical data tracking

### Command Line Tools

**Lighthouse CI**:
```bash
npm install -g @lhci/cli
lhci autorun --collect.url=http://localhost:3000
```

**web-vitals Library**:
```bash
npm install web-vitals
```

---

## Manual Performance Testing

### Step 1: Clear Browser Cache

1. Open Chrome DevTools (F12)
2. Go to **Application** tab
3. Click **Clear storage** in left sidebar
4. Click **Clear site data** button
5. Refresh page

### Step 2: Throttle Network Connection

1. Open **Network** tab in DevTools
2. Click throttling dropdown (default: "No throttling")
3. Select network condition:
   - **Slow 3G**: 400Kbps, 400ms RTT
   - **Fast 3G**: 1.6Mbps, 150ms RTT
   - **Regular 4G**: 4Mbps, 20ms RTT

### Step 3: Record Performance Timeline

1. Open **Performance** tab
2. Click **Record** button (or Ctrl+E)
3. Reload page
4. Stop recording after page loads
5. Analyze timeline:
   - **Yellow bars**: JavaScript execution
   - **Purple bars**: Rendering/layout
   - **Green bars**: Painting
   - **Gray bars**: Other (loading, parsing)

### Step 4: Measure Key Metrics

**From Performance Timeline**:
- **FCP (First Contentful Paint)**: First text/image rendered
- **LCP (Largest Contentful Paint)**: Largest element rendered
- **TTI (Time to Interactive)**: Page becomes fully interactive
- **TBT (Total Blocking Time)**: Sum of all blocking time >50ms

**From Network Tab**:
- **DOMContentLoaded**: HTML parsed, DOM ready
- **Load**: All resources loaded
- **Total transferred**: Amount of data downloaded
- **Resource count**: Number of requests

### Step 5: Check Layout Shifts

1. Open **Performance** tab
2. Enable **Experience** section in settings
3. Record page load
4. Look for red bars in **Experience** lane
5. Click red bars to identify shifting elements
6. Fix by setting explicit dimensions on images/ads

---

## Automated Performance Testing

### Lighthouse Audit

**Run from DevTools**:
1. Open DevTools
2. Go to **Lighthouse** tab
3. Select categories:
   - ✅ Performance
   - ✅ Accessibility
   - ✅ Best Practices
   - ✅ SEO
4. Select device: Mobile or Desktop
5. Click **Analyze page load**

**Run from Command Line**:
```bash
# Install Lighthouse
npm install -g lighthouse

# Run audit
lighthouse https://your-site.com --view

# Output JSON
lighthouse https://your-site.com --output json --output-path ./report.json

# Mobile simulation
lighthouse https://your-site.com --preset=mobile --view

# Throttled connection
lighthouse https://your-site.com --throttling-method=simulate --view
```

**Lighthouse CI (for continuous testing)**:
```bash
# Install
npm install -g @lhci/cli

# Configure (create lighthouserc.json)
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000"],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.9}],
        "categories:accessibility": ["warn", {"minScore": 0.9}]
      }
    },
    "upload": {
      "target": "temporary-public-storage"
    }
  }
}

# Run
lhci autorun
```

### Custom Performance Scripts

**performance-test.js**:
```javascript
const puppeteer = require('puppeteer');

async function testPerformance(url) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  // Enable performance metrics
  await page.evaluateOnNewDocument(() => {
    window.performance.mark('start');
  });

  // Navigate to page
  await page.goto(url, { waitUntil: 'networkidle2' });

  // Get performance metrics
  const metrics = await page.evaluate(() => {
    const perfData = performance.getEntriesByType('navigation')[0];
    const paintData = performance.getEntriesByType('paint');

    return {
      // Navigation timing
      dns: perfData.domainLookupEnd - perfData.domainLookupStart,
      tcp: perfData.connectEnd - perfData.connectStart,
      ttfb: perfData.responseStart - perfData.requestStart,
      download: perfData.responseEnd - perfData.responseStart,
      domInteractive: perfData.domInteractive - perfData.fetchStart,
      domComplete: perfData.domComplete - perfData.fetchStart,
      loadComplete: perfData.loadEventEnd - perfData.fetchStart,

      // Paint timing
      fcp: paintData.find(p => p.name === 'first-contentful-paint')?.startTime,

      // Resource summary
      resources: performance.getEntriesByType('resource').length,
      totalSize: performance.getEntriesByType('resource')
        .reduce((sum, r) => sum + (r.transferSize || 0), 0)
    };
  });

  console.log('Performance Metrics:', metrics);

  await browser.close();
  return metrics;
}

// Run test
testPerformance('http://localhost:3000');
```

---

## Core Web Vitals Testing

### LCP (Largest Contentful Paint)

**What it measures**: Time until largest visible element renders

**Target**: < 2.0s (our target), < 2.5s (Google's "good")

**How to test**:
```javascript
import {getLCP} from 'web-vitals';

getLCP((metric) => {
  console.log('LCP:', metric.value, 'ms');
  console.log('Element:', metric.entries[0].element);
});
```

**How to improve**:
- Optimize hero images (WebP, responsive images)
- Preload critical resources
- Minimize render-blocking resources
- Use CDN for faster delivery
- Enable server-side rendering (SSR)

**DevTools check**:
1. Record **Performance** timeline
2. Look for **LCP** marker in timeline
3. Click marker to see which element was measured

### FID (First Input Delay)

**What it measures**: Time from first user interaction to browser response

**Target**: < 75ms (our target), < 100ms (Google's "good")

**How to test**:
```javascript
import {getFID} from 'web-vitals';

getFID((metric) => {
  console.log('FID:', metric.value, 'ms');
  console.log('Event type:', metric.entries[0].name);
});
```

**How to improve**:
- Break up long tasks (>50ms)
- Use web workers for heavy computation
- Defer non-critical JavaScript
- Optimize third-party scripts
- Use code splitting

**DevTools check**:
1. Record **Performance** timeline
2. Look for long tasks (yellow bars >50ms)
3. Use **Bottom-Up** tab to find expensive functions

### CLS (Cumulative Layout Shift)

**What it measures**: Visual stability during page load

**Target**: < 0.05 (our target), < 0.1 (Google's "good")

**How to test**:
```javascript
import {getCLS} from 'web-vitals';

getCLS((metric) => {
  console.log('CLS:', metric.value);
  console.log('Shifts:', metric.entries.length);
});
```

**How to improve**:
- Set explicit width/height on images
- Reserve space for ads and embeds
- Avoid inserting content above existing content
- Use CSS aspect-ratio for dynamic content
- Preload fonts to prevent font swap shifts

**DevTools check**:
1. Record **Performance** timeline
2. Enable **Experience** section
3. Look for red bars showing layout shifts
4. Click to see which elements shifted

---

## Network Performance Testing

### Throttling Presets

**Chrome DevTools Network Presets**:

| Preset | Download | Upload | Latency | Use Case |
|--------|----------|--------|---------|----------|
| Slow 3G | 400 Kbps | 400 Kbps | 400ms | Emerging markets |
| Fast 3G | 1.6 Mbps | 750 Kbps | 150ms | Average mobile |
| Regular 4G | 4 Mbps | 3 Mbps | 20ms | Good mobile |
| Fast 4G/LTE | 10 Mbps | 5 Mbps | 10ms | Excellent mobile |
| WiFi | 30 Mbps | 15 Mbps | 2ms | Desktop/WiFi |

**Custom Throttling**:
```javascript
// In Puppeteer/Playwright
await page.emulateNetworkConditions({
  offline: false,
  downloadThroughput: 400 * 1024 / 8, // 400 Kbps in bytes/s
  uploadThroughput: 400 * 1024 / 8,
  latency: 400 // ms
});
```

### Testing Different Network Conditions

**Slow 3G Test**:
```bash
# Lighthouse with Slow 3G
lighthouse https://your-site.com \
  --throttling-method=simulate \
  --throttling.rttMs=400 \
  --throttling.throughputKbps=400 \
  --view
```

**Expected Results**:
- Initial load: < 3.0s
- LCP: < 3.5s
- Progressive enhancement should work
- Critical content should load first

**Fast 3G Test**:
- Initial load: < 2.0s
- LCP: < 2.5s
- Most functionality available

**WiFi Test**:
- Initial load: < 1.0s
- LCP: < 2.0s
- Full functionality immediately

---

## Real User Monitoring (RUM)

### web-vitals Library Integration

**Install**:
```bash
npm install web-vitals
```

**Basic Implementation**:
```javascript
import {getLCP, getFID, getCLS, getFCP, getTTFB} from 'web-vitals';

function sendToAnalytics(metric) {
  const body = JSON.stringify({
    name: metric.name,
    value: metric.value,
    id: metric.id,
    url: window.location.href,
    userAgent: navigator.userAgent,
    timestamp: Date.now()
  });

  // Send to your analytics endpoint
  navigator.sendBeacon('/api/analytics', body);

  // Or log to console in development
  console.log(metric.name, metric.value);
}

// Measure all Core Web Vitals
getLCP(sendToAnalytics);
getFID(sendToAnalytics);
getCLS(sendToAnalytics);
getFCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

**Advanced Implementation with Percentiles**:
```javascript
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      lcp: [],
      fid: [],
      cls: [],
      fcp: [],
      ttfb: []
    };

    this.init();
  }

  init() {
    getLCP((metric) => this.collect('lcp', metric));
    getFID((metric) => this.collect('fid', metric));
    getCLS((metric) => this.collect('cls', metric));
    getFCP((metric) => this.collect('fcp', metric));
    getTTFB((metric) => this.collect('ttfb', metric));

    // Send batch every 30 seconds
    setInterval(() => this.sendBatch(), 30000);
  }

  collect(name, metric) {
    this.metrics[name].push({
      value: metric.value,
      id: metric.id,
      timestamp: Date.now()
    });
  }

  sendBatch() {
    if (Object.values(this.metrics).every(arr => arr.length === 0)) return;

    const payload = {
      url: window.location.href,
      userAgent: navigator.userAgent,
      connection: this.getConnectionInfo(),
      metrics: this.getPercentiles()
    };

    navigator.sendBeacon('/api/performance', JSON.stringify(payload));

    // Clear metrics after sending
    Object.keys(this.metrics).forEach(key => this.metrics[key] = []);
  }

  getPercentiles() {
    const result = {};

    Object.keys(this.metrics).forEach(name => {
      const values = this.metrics[name].map(m => m.value).sort((a, b) => a - b);

      if (values.length === 0) return;

      result[name] = {
        p50: this.percentile(values, 50),
        p75: this.percentile(values, 75),
        p95: this.percentile(values, 95),
        count: values.length
      };
    });

    return result;
  }

  percentile(values, p) {
    const index = Math.ceil((p / 100) * values.length) - 1;
    return values[index];
  }

  getConnectionInfo() {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    if (!connection) return null;

    return {
      effectiveType: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt,
      saveData: connection.saveData
    };
  }
}

// Initialize monitoring
const monitor = new PerformanceMonitor();
```

---

## Performance Debugging

### Common Performance Issues

#### Issue 1: Slow LCP

**Symptoms**:
- LCP > 2.5s
- Hero image loads slowly

**Debug Steps**:
1. Open Network tab
2. Find LCP element resource (usually largest image)
3. Check:
   - File size (should be < 200KB compressed)
   - Format (should be WebP/AVIF)
   - Loading priority (should be high)
   - Lazy loading (should NOT be on hero image)

**Solutions**:
- Optimize image (WebP, compression)
- Preload hero image: `<link rel="preload" as="image" href="hero.webp">`
- Use responsive images with srcset
- Enable CDN
- Use priority hint: `<img fetchpriority="high">`

#### Issue 2: High FID

**Symptoms**:
- FID > 100ms
- Page feels unresponsive

**Debug Steps**:
1. Open Performance tab
2. Record interaction
3. Look for long tasks (yellow bars > 50ms)
4. Use **Bottom-Up** tab to find expensive functions

**Solutions**:
- Break up long tasks with `setTimeout` or `requestIdleCallback`
- Move heavy work to web worker
- Defer non-critical JavaScript
- Use code splitting
- Optimize third-party scripts

#### Issue 3: High CLS

**Symptoms**:
- CLS > 0.1
- Content jumps during load

**Debug Steps**:
1. Record Performance timeline
2. Enable **Experience** section
3. Look for red bars (layout shifts)
4. Click to see which elements shifted

**Solutions**:
- Set explicit dimensions on images: `<img width="800" height="600">`
- Use aspect-ratio CSS: `img { aspect-ratio: 16/9; }`
- Reserve space for ads: `<div style="min-height: 250px;">`
- Preload fonts to prevent FOIT/FOUT
- Avoid inserting content above fold

#### Issue 4: Large Bundle Size

**Symptoms**:
- JavaScript > 300KB
- Slow initial load

**Debug Steps**:
1. Open **Coverage** tab in DevTools
2. Reload page
3. Look for unused code (red bars)
4. Analyze with webpack-bundle-analyzer

**Solutions**:
- Enable code splitting
- Remove unused dependencies
- Use tree shaking
- Lazy load routes/components
- Externalize large libraries to CDN

#### Issue 5: Too Many Requests

**Symptoms**:
- 100+ network requests
- Slow on slow connections

**Debug Steps**:
1. Open **Network** tab
2. Sort by **Type** and **Size**
3. Identify unnecessary requests

**Solutions**:
- Bundle CSS/JS files
- Use image sprites for icons (or SVG sprites)
- Inline small resources
- Use HTTP/2 Server Push
- Implement request batching

---

## Screen-by-Screen Performance Checklist

### Splash Screen

**Performance Goals**:
- LCP: < 1.0s (minimal content)
- Total size: < 50KB

**Checklist**:
- [ ] Logo optimized (SVG or WebP < 10KB)
- [ ] Minimal JavaScript
- [ ] No external dependencies
- [ ] Instant transition to next screen

### Camera Capture Screen

**Performance Goals**:
- LCP: < 1.5s
- Camera initialization: < 500ms

**Checklist**:
- [ ] Camera permissions requested efficiently
- [ ] Preview renders immediately
- [ ] OCR library lazy loaded
- [ ] Image processing doesn't block UI

### Scanning Screen

**Performance Goals**:
- Progress animation: 60fps
- Processing time: < 2s

**Checklist**:
- [ ] Animation uses transform/opacity
- [ ] Heavy processing in web worker
- [ ] Progress feedback smooth
- [ ] No layout shifts

### Parse Review Screen

**Performance Goals**:
- LCP: < 1.5s
- Form interaction: < 50ms

**Checklist**:
- [ ] Form fields render instantly
- [ ] Input validation debounced (300ms)
- [ ] Edit icons optimized
- [ ] Confidence chips lightweight

### Contractor Profile Screen

**Performance Goals**:
- LCP: < 2.0s (includes map)
- Map initialization: < 1s

**Checklist**:
- [ ] Logo image optimized (< 50KB)
- [ ] Map lazy loaded below fold
- [ ] Service chips cached
- [ ] Action buttons instant

### Match Results Screen

**Performance Goals**:
- LCP: < 2.0s
- List rendering: 60fps scrolling

**Checklist**:
- [ ] Virtual scrolling for >20 items
- [ ] Card images lazy loaded
- [ ] Comparison toggles instant
- [ ] Distance calculations cached

### Lead Preview Screen

**Performance Goals**:
- LCP: < 1.5s
- Unlock action: < 200ms

**Checklist**:
- [ ] Blur effect GPU accelerated
- [ ] Map optimized
- [ ] Payment integration lazy loaded
- [ ] Receipt generation fast

### Messaging Screen

**Performance Goals**:
- LCP: < 1.5s
- Message send: < 500ms

**Checklist**:
- [ ] Chat history virtualized
- [ ] Images compressed before upload
- [ ] Quick replies instant
- [ ] Safety banner static

### Post Job Screen

**Performance Goals**:
- LCP: < 1.5s
- Form submission: < 1s

**Checklist**:
- [ ] Category tiles optimized
- [ ] Budget slider smooth (60fps)
- [ ] Photo upload progress shown
- [ ] Form validation client-side

### Home Feed Screen

**Performance Goals**:
- LCP: < 2.0s
- Infinite scroll: 60fps

**Checklist**:
- [ ] Cards lazy loaded
- [ ] Images progressive
- [ ] Floating button static
- [ ] Feed caching enabled

### Checkout Screen

**Performance Goals**:
- LCP: < 1.5s
- Payment processing: < 2s

**Checklist**:
- [ ] Payment SDK lazy loaded
- [ ] Pricing calculation instant
- [ ] ROI microcopy static
- [ ] Success animation smooth

---

## Continuous Performance Monitoring

### GitHub Actions Workflow

**.github/workflows/performance.yml**:
```yaml
name: Performance Testing

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '16'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Start server
        run: npm start &
        env:
          PORT: 3000

      - name: Wait for server
        run: npx wait-on http://localhost:3000

      - name: Run Lighthouse CI
        run: |
          npm install -g @lhci/cli
          lhci autorun
        env:
          LHCI_GITHUB_APP_TOKEN: ${{ secrets.LHCI_GITHUB_APP_TOKEN }}

      - name: Upload results
        uses: actions/upload-artifact@v2
        with:
          name: lighthouse-results
          path: .lighthouseci
```

### Performance Budgets

**lighthouserc.json**:
```json
{
  "ci": {
    "collect": {
      "numberOfRuns": 3,
      "url": ["http://localhost:3000"]
    },
    "assert": {
      "preset": "lighthouse:no-pwa",
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.9}],
        "categories:accessibility": ["warn", {"minScore": 0.9}],
        "first-contentful-paint": ["error", {"maxNumericValue": 2000}],
        "largest-contentful-paint": ["error", {"maxNumericValue": 2500}],
        "cumulative-layout-shift": ["error", {"maxNumericValue": 0.1}],
        "total-blocking-time": ["error", {"maxNumericValue": 300}],
        "speed-index": ["error", {"maxNumericValue": 3000}],
        "interactive": ["error", {"maxNumericValue": 3500}]
      }
    }
  }
}
```

### Performance Dashboard

Track metrics over time using tools like:
- **Lighthouse CI Server**: Historical Lighthouse reports
- **SpeedCurve**: Performance monitoring SaaS
- **WebPageTest**: API for automated testing
- **Custom Dashboard**: Using collected RUM data

---

## Summary

**Essential Testing Workflow**:

1. **Daily Development**:
   - Use DevTools Performance/Network tabs
   - Check Lighthouse score before commit
   - Test on throttled 3G connection

2. **Before Deployment**:
   - Run full Lighthouse CI suite
   - Test Core Web Vitals on real devices
   - Verify performance budgets

3. **After Deployment**:
   - Monitor RUM data for 24 hours
   - Check field data in PageSpeed Insights
   - Investigate any regressions

4. **Weekly**:
   - Review RUM percentiles (p75, p95)
   - Check for new performance issues
   - Update performance baselines

**Key Metrics to Track**:
- ✅ LCP < 2.0s
- ✅ FID < 75ms
- ✅ CLS < 0.05
- ✅ Total bundle < 500KB
- ✅ Load time < 1.5s (WiFi), < 3.0s (3G)

---

## Resources

**Tools**:
- Chrome DevTools: https://developer.chrome.com/docs/devtools/
- Lighthouse: https://developers.google.com/web/tools/lighthouse
- WebPageTest: https://www.webpagetest.org/
- PageSpeed Insights: https://pagespeed.web.dev/

**Documentation**:
- Web Vitals: https://web.dev/vitals/
- Performance API: https://developer.mozilla.org/en-US/docs/Web/API/Performance
- Network Information API: https://developer.mozilla.org/en-US/docs/Web/API/Network_Information_API

**Libraries**:
- web-vitals: https://github.com/GoogleChrome/web-vitals
- Puppeteer: https://pptr.dev/
- Playwright: https://playwright.dev/
