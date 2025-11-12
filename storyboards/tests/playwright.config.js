// playwright.config.js - Playwright Test Configuration
// Complete configuration for cross-browser, cross-device automated testing

const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  // Test directory
  testDir: './tests',

  // Test match patterns
  testMatch: '**/*.spec.js',

  // Maximum time one test can run (5 minutes)
  timeout: 5 * 60 * 1000,

  // Maximum time expect() should wait (10 seconds)
  expect: {
    timeout: 10 * 1000,
  },

  // Run tests in files in parallel
  fullyParallel: true,

  // Fail the build on CI if you accidentally left test.only
  forbidOnly: !!process.env.CI,

  // Retry on CI only
  retries: process.env.CI ? 2 : 0,

  // Limit parallel workers on CI, use all cores locally
  workers: process.env.CI ? 2 : undefined,

  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['list'], // Console output
  ],

  // Shared settings for all projects
  use: {
    // Base URL for app
    baseURL: process.env.BASE_URL || 'http://localhost:8080',

    // Collect trace on first retry
    trace: 'on-first-retry',

    // Screenshot on failure
    screenshot: 'only-on-failure',

    // Video on failure
    video: 'retain-on-failure',

    // Maximum time for page.goto()
    navigationTimeout: 30 * 1000,

    // Maximum time for page.waitForSelector()
    actionTimeout: 10 * 1000,

    // Viewport size (default, overridden per device)
    viewport: { width: 375, height: 667 },

    // User agent (overridden per device)
    // userAgent: '...',

    // Accept downloads during tests
    acceptDownloads: true,

    // Ignore HTTPS errors
    ignoreHTTPSErrors: true,

    // Permissions granted by default
    permissions: ['camera', 'geolocation'],

    // Geolocation
    geolocation: { latitude: 37.7749, longitude: -122.4194 }, // San Francisco

    // Locale and timezone
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles',

    // Color scheme
    colorScheme: 'light',
  },

  // Projects for different browsers and devices
  projects: [
    // ============================================
    // Desktop Browsers
    // ============================================
    {
      name: 'chromium-desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
      },
    },

    {
      name: 'firefox-desktop',
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 720 },
      },
    },

    {
      name: 'webkit-desktop',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 720 },
      },
    },

    {
      name: 'edge-desktop',
      use: {
        ...devices['Desktop Edge'],
        viewport: { width: 1280, height: 720 },
      },
    },

    // ============================================
    // Mobile - iOS Safari
    // ============================================
    {
      name: 'iphone-se',
      use: {
        ...devices['iPhone SE'],
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true,
      },
    },

    {
      name: 'iphone-12-pro',
      use: {
        ...devices['iPhone 12 Pro'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },

    {
      name: 'iphone-14-pro-max',
      use: {
        ...devices['iPhone 14 Pro Max'],
        viewport: { width: 430, height: 932 },
        isMobile: true,
        hasTouch: true,
      },
    },

    // ============================================
    // Mobile - Android Chrome
    // ============================================
    {
      name: 'pixel-5',
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 393, height: 851 },
        isMobile: true,
        hasTouch: true,
      },
    },

    {
      name: 'galaxy-s21',
      use: {
        ...devices['Galaxy S21'],
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },

    // ============================================
    // Tablet - iPad
    // ============================================
    {
      name: 'ipad-mini',
      use: {
        ...devices['iPad Mini'],
        viewport: { width: 768, height: 1024 },
        isMobile: true,
        hasTouch: true,
      },
    },

    {
      name: 'ipad-pro-11',
      use: {
        ...devices['iPad Pro 11'],
        viewport: { width: 834, height: 1194 },
        isMobile: true,
        hasTouch: true,
      },
    },

    // ============================================
    // Landscape Orientations
    // ============================================
    {
      name: 'iphone-12-landscape',
      use: {
        ...devices['iPhone 12 Pro'],
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      },
    },

    {
      name: 'ipad-landscape',
      use: {
        ...devices['iPad Mini'],
        viewport: { width: 1024, height: 768 },
        isMobile: true,
        hasTouch: true,
      },
    },

    // ============================================
    // Accessibility Testing
    // ============================================
    {
      name: 'high-contrast',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        colorScheme: 'dark',
        forcedColors: 'active',
      },
    },

    {
      name: 'reduced-motion',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        reducedMotion: 'reduce',
      },
    },

    // ============================================
    // Network Conditions Testing
    // ============================================
    {
      name: 'slow-3g',
      use: {
        ...devices['iPhone 12 Pro'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        // Slow 3G network throttling
        offline: false,
        // Custom slow network emulation via context options
      },
    },

    {
      name: 'offline',
      use: {
        ...devices['iPhone 12 Pro'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        offline: true,
      },
    },
  ],

  // Web server configuration (if running locally)
  webServer: process.env.CI ? undefined : {
    command: 'npm run serve',
    url: 'http://localhost:8080',
    timeout: 120 * 1000,
    reuseExistingServer: !process.env.CI,
  },

  // Global setup/teardown
  globalSetup: require.resolve('./tests/global-setup.js'),
  globalTeardown: require.resolve('./tests/global-teardown.js'),
});
