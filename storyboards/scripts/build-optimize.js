#!/usr/bin/env node

/**
 * Build Optimization Script
 *
 * Automated build-time optimizations:
 * - Minify CSS and JavaScript
 * - Remove unused CSS (PurgeCSS)
 * - Generate critical CSS
 * - Compress assets with Gzip/Brotli
 * - Generate integrity hashes
 * - Update service worker cache manifest
 *
 * Usage:
 *   node build-optimize.js [--no-minify] [--no-purge] [--no-compress]
 *
 * Requirements:
 *   npm install terser clean-css purgecss zlib glob fs-extra crypto
 */

const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');
const { minify: terserMinify } = require('terser');
const CleanCSS = require('clean-css');
const { PurgeCSS } = require('purgecss');
const zlib = require('zlib');
const crypto = require('crypto');

// ============================================================================
// Configuration
// ============================================================================

const CONFIG = {
  // Input/output directories
  sourceDir: path.resolve(__dirname, '../'),
  buildDir: path.resolve(__dirname, '../build'),

  // Optimization flags (can be overridden by CLI args)
  minify: true,
  purgeCss: true,
  compress: true,
  generateIntegrity: true,
  updateServiceWorker: true,

  // Minification settings
  terserOptions: {
    compress: {
      drop_console: false, // Keep console for debugging
      drop_debugger: true,
      pure_funcs: ['console.debug']
    },
    mangle: {
      safari10: true
    },
    format: {
      comments: false
    }
  },

  cleanCssOptions: {
    level: 2,
    compatibility: 'ie11'
  },

  // PurgeCSS settings
  purgeCssOptions: {
    content: ['**/*.html', '**/*.js'],
    defaultExtractor: content => content.match(/[\w-/:]+(?<!:)/g) || [],
    safelist: {
      standard: [
        /^is-/,
        /^has-/,
        /^breakpoint-/,
        /^orientation-/,
        /^platform-/,
        /^touch-/,
        /^hover-/,
        /^retina-/,
        /^loading/,
        /^error/,
        /^active/,
        /^disabled/
      ],
      deep: [],
      greedy: [/^data-/, /^aria-/]
    }
  },

  // Compression settings
  gzipOptions: {
    level: 9
  },

  brotliOptions: {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 11
    }
  }
};

// ============================================================================
// Main Build Process
// ============================================================================

async function main() {
  // Parse CLI arguments
  parseArguments();

  console.log('🚀 Build Optimization Started\n');
  console.log(`📁 Source: ${CONFIG.sourceDir}`);
  console.log(`📁 Build:  ${CONFIG.buildDir}\n`);

  const stats = {
    jsMinified: 0,
    cssMinified: 0,
    cssRulesRemoved: 0,
    filesCompressed: 0,
    originalSize: 0,
    optimizedSize: 0,
    errors: 0
  };

  // Ensure build directory exists
  await fs.ensureDir(CONFIG.buildDir);

  // Copy all files to build directory
  console.log('📋 Copying files to build directory...');
  await fs.copy(CONFIG.sourceDir, CONFIG.buildDir, {
    filter: (src) => {
      // Exclude certain directories and files
      const exclude = [
        '/build',
        '/node_modules',
        '/.git',
        '/scripts',
        '/enhancements',
        '.DS_Store'
      ];
      return !exclude.some(pattern => src.includes(pattern));
    }
  });
  console.log('✓ Files copied\n');

  // Optimize JavaScript
  if (CONFIG.minify) {
    console.log('⚡ Minifying JavaScript...');
    const jsFiles = glob.sync(`${CONFIG.buildDir}/**/*.js`);
    for (const file of jsFiles) {
      try {
        const result = await minifyJavaScript(file);
        stats.jsMinified++;
        stats.originalSize += result.originalSize;
        stats.optimizedSize += result.optimizedSize;
        printFileSavings(file, result.originalSize, result.optimizedSize);
      } catch (error) {
        console.error(`❌ Error minifying ${path.basename(file)}:`, error.message);
        stats.errors++;
      }
    }
    console.log(`✓ Minified ${stats.jsMinified} JavaScript file(s)\n`);
  }

  // Optimize CSS
  if (CONFIG.minify || CONFIG.purgeCss) {
    console.log('🎨 Optimizing CSS...');
    const cssFiles = glob.sync(`${CONFIG.buildDir}/**/*.css`);

    for (const file of cssFiles) {
      try {
        let result;

        if (CONFIG.purgeCss) {
          result = await purgeCss(file);
          stats.cssRulesRemoved += result.rulesRemoved;
        }

        if (CONFIG.minify) {
          result = await minifyCss(file);
        }

        stats.cssMinified++;
        stats.originalSize += result.originalSize;
        stats.optimizedSize += result.optimizedSize;
        printFileSavings(file, result.originalSize, result.optimizedSize);

      } catch (error) {
        console.error(`❌ Error optimizing ${path.basename(file)}:`, error.message);
        stats.errors++;
      }
    }
    console.log(`✓ Optimized ${stats.cssMinified} CSS file(s)\n`);
  }

  // Compress assets
  if (CONFIG.compress) {
    console.log('📦 Compressing assets...');
    const assetFiles = glob.sync(`${CONFIG.buildDir}/**/*.{html,css,js,svg,json}`);

    for (const file of assetFiles) {
      try {
        await compressFile(file);
        stats.filesCompressed++;
      } catch (error) {
        console.error(`❌ Error compressing ${path.basename(file)}:`, error.message);
        stats.errors++;
      }
    }
    console.log(`✓ Compressed ${stats.filesCompressed} file(s)\n`);
  }

  // Generate integrity hashes
  if (CONFIG.generateIntegrity) {
    console.log('🔒 Generating integrity hashes...');
    const manifestPath = path.join(CONFIG.buildDir, 'integrity-manifest.json');
    await generateIntegrityManifest(manifestPath);
    console.log(`✓ Generated ${manifestPath}\n`);
  }

  // Update service worker cache manifest
  if (CONFIG.updateServiceWorker) {
    console.log('⚙️  Updating service worker cache manifest...');
    await updateServiceWorkerManifest();
    console.log('✓ Service worker updated\n');
  }

  // Print summary
  printSummary(stats);
}

// ============================================================================
// Optimization Functions
// ============================================================================

/**
 * Minify JavaScript file using Terser
 */
async function minifyJavaScript(filePath) {
  const code = await fs.readFile(filePath, 'utf8');
  const originalSize = Buffer.byteLength(code, 'utf8');

  const result = await terserMinify(code, CONFIG.terserOptions);

  if (result.error) {
    throw result.error;
  }

  await fs.writeFile(filePath, result.code, 'utf8');

  const optimizedSize = Buffer.byteLength(result.code, 'utf8');

  return { originalSize, optimizedSize };
}

/**
 * Minify CSS file using CleanCSS
 */
async function minifyCss(filePath) {
  const code = await fs.readFile(filePath, 'utf8');
  const originalSize = Buffer.byteLength(code, 'utf8');

  const result = new CleanCSS(CONFIG.cleanCssOptions).minify(code);

  if (result.errors && result.errors.length > 0) {
    throw new Error(result.errors.join(', '));
  }

  await fs.writeFile(filePath, result.styles, 'utf8');

  const optimizedSize = Buffer.byteLength(result.styles, 'utf8');

  return { originalSize, optimizedSize };
}

/**
 * Remove unused CSS using PurgeCSS
 */
async function purgeCss(filePath) {
  const code = await fs.readFile(filePath, 'utf8');
  const originalSize = Buffer.byteLength(code, 'utf8');

  const purgeCSSResult = await new PurgeCSS().purge({
    ...CONFIG.purgeCssOptions,
    content: glob.sync(`${CONFIG.buildDir}/**/*.{html,js}`),
    css: [{ raw: code }]
  });

  const purgedCss = purgeCSSResult[0].css;

  await fs.writeFile(filePath, purgedCss, 'utf8');

  const optimizedSize = Buffer.byteLength(purgedCss, 'utf8');

  // Estimate rules removed (rough calculation)
  const originalRules = (code.match(/\{/g) || []).length;
  const optimizedRules = (purgedCss.match(/\{/g) || []).length;
  const rulesRemoved = originalRules - optimizedRules;

  return { originalSize, optimizedSize, rulesRemoved };
}

/**
 * Compress file with Gzip and Brotli
 */
async function compressFile(filePath) {
  const content = await fs.readFile(filePath);

  // Gzip compression
  const gzipPath = `${filePath}.gz`;
  const gzipped = zlib.gzipSync(content, CONFIG.gzipOptions);
  await fs.writeFile(gzipPath, gzipped);

  // Brotli compression
  const brotliPath = `${filePath}.br`;
  const brotlied = zlib.brotliCompressSync(content, CONFIG.brotliOptions);
  await fs.writeFile(brotliPath, brotlied);

  const originalSize = content.length;
  const gzipSize = gzipped.length;
  const brotliSize = brotlied.length;

  const gzipSavings = ((1 - gzipSize / originalSize) * 100).toFixed(1);
  const brotliSavings = ((1 - brotliSize / originalSize) * 100).toFixed(1);

  console.log(`   ${path.basename(filePath)}`);
  console.log(`   Gzip:   ${formatBytes(gzipSize)} (${gzipSavings}% smaller)`);
  console.log(`   Brotli: ${formatBytes(brotliSize)} (${brotliSavings}% smaller)`);
}

/**
 * Generate integrity hashes for all assets
 */
async function generateIntegrityManifest(manifestPath) {
  const assetFiles = glob.sync(`${CONFIG.buildDir}/**/*.{css,js}`);
  const manifest = {};

  for (const file of assetFiles) {
    const content = await fs.readFile(file);
    const hash = crypto.createHash('sha384').update(content).digest('base64');
    const relativePath = path.relative(CONFIG.buildDir, file);

    manifest[relativePath] = {
      integrity: `sha384-${hash}`,
      size: content.length
    };
  }

  await fs.writeJson(manifestPath, manifest, { spaces: 2 });
}

/**
 * Update service worker with build file list
 */
async function updateServiceWorkerManifest() {
  const swPath = path.join(CONFIG.buildDir, 'service-worker.js');

  if (!await fs.pathExists(swPath)) {
    console.log('   ⚠️  Service worker not found, skipping');
    return;
  }

  // Get all static assets
  const staticAssets = glob.sync(`${CONFIG.buildDir}/**/*.{html,css,js,svg,json,png,jpg,webp,avif}`, {
    ignore: ['**/service-worker.js', '**/offline.html']
  }).map(file => {
    // Convert absolute path to relative URL
    let relativePath = path.relative(CONFIG.buildDir, file);
    // Normalize path separators for URLs
    relativePath = relativePath.split(path.sep).join('/');
    return '/' + relativePath;
  });

  // Read service worker file
  let swContent = await fs.readFile(swPath, 'utf8');

  // Update STATIC_ASSETS array
  const assetsList = JSON.stringify(staticAssets, null, 2)
    .split('\n')
    .map(line => '  ' + line)
    .join('\n');

  swContent = swContent.replace(
    /const STATIC_ASSETS = \[[\s\S]*?\];/,
    `const STATIC_ASSETS = ${assetsList};`
  );

  // Update cache version with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  swContent = swContent.replace(
    /const CACHE_VERSION = '[^']*';/,
    `const CACHE_VERSION = 'v1.0.0-${timestamp}';`
  );

  await fs.writeFile(swPath, swContent, 'utf8');

  console.log(`   ✓ Updated ${staticAssets.length} assets in service worker`);
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Parse command line arguments
 */
function parseArguments() {
  const args = process.argv.slice(2);

  for (const arg of args) {
    if (arg === '--no-minify') CONFIG.minify = false;
    if (arg === '--no-purge') CONFIG.purgeCss = false;
    if (arg === '--no-compress') CONFIG.compress = false;
    if (arg === '--no-integrity') CONFIG.generateIntegrity = false;
    if (arg === '--no-sw-update') CONFIG.updateServiceWorker = false;
  }
}

/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Print file optimization savings
 */
function printFileSavings(filePath, originalSize, optimizedSize) {
  const savings = ((1 - optimizedSize / originalSize) * 100).toFixed(1);
  const filename = path.basename(filePath);

  console.log(`   ✓ ${filename}: ${formatBytes(originalSize)} → ${formatBytes(optimizedSize)} (${savings}% smaller)`);
}

/**
 * Print build summary
 */
function printSummary(stats) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 Build Optimization Summary');
  console.log('='.repeat(60));
  console.log(`⚡ JavaScript files minified:  ${stats.jsMinified}`);
  console.log(`🎨 CSS files optimized:        ${stats.cssMinified}`);
  console.log(`📦 Files compressed:           ${stats.filesCompressed}`);
  console.log(`❌ Errors:                     ${stats.errors}`);

  if (stats.cssRulesRemoved > 0) {
    console.log(`\n🧹 Unused CSS rules removed:   ${stats.cssRulesRemoved}`);
  }

  if (stats.originalSize > 0) {
    const totalSavings = ((1 - stats.optimizedSize / stats.originalSize) * 100).toFixed(1);
    const savedBytes = stats.originalSize - stats.optimizedSize;

    console.log(`\n📦 Total original size:        ${formatBytes(stats.originalSize)}`);
    console.log(`📦 Total optimized size:       ${formatBytes(stats.optimizedSize)}`);
    console.log(`💾 Total saved:                ${formatBytes(savedBytes)} (${totalSavings}%)`);
  }

  console.log('='.repeat(60));
  console.log('\n✨ Build optimization complete!\n');
}

// ============================================================================
// Run
// ============================================================================

if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { main };
