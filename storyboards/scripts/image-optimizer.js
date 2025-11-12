#!/usr/bin/env node

/**
 * Image Optimization Script
 *
 * Automatically optimizes images for web delivery:
 * - Converts to modern formats (WebP, AVIF)
 * - Generates multiple sizes for responsive images
 * - Compresses images with optimal quality settings
 * - Generates srcset markup
 *
 * Usage:
 *   node image-optimizer.js <input-directory> <output-directory>
 *
 * Example:
 *   node image-optimizer.js ./assets/images ./assets/optimized
 *
 * Requirements:
 *   npm install sharp glob fs-extra
 */

const fs = require('fs-extra');
const path = require('path');
const sharp = require('sharp');
const glob = require('glob');

// ============================================================================
// Configuration
// ============================================================================

const CONFIG = {
  // Responsive image sizes (width in pixels)
  sizes: [
    { name: 'mobile', width: 400 },
    { name: 'tablet', width: 800 },
    { name: 'desktop', width: 1200 },
    { name: 'retina-mobile', width: 800 },   // 2x mobile
    { name: 'retina-tablet', width: 1600 },  // 2x tablet
    { name: 'retina-desktop', width: 2400 }  // 2x desktop
  ],

  // Output formats
  formats: ['webp', 'avif', 'jpeg'],

  // Quality settings by format
  quality: {
    jpeg: 80,
    webp: 80,
    avif: 65
  },

  // Compression settings
  compression: {
    jpeg: {
      mozjpeg: true,
      progressive: true
    },
    webp: {
      effort: 4,
      lossless: false
    },
    avif: {
      effort: 4,
      lossless: false
    }
  },

  // Skip images smaller than this (already optimized)
  minFileSize: 5000, // 5KB

  // Supported input formats
  supportedFormats: ['.jpg', '.jpeg', '.png', '.webp', '.tiff'],

  // Generate manifest file
  generateManifest: true
};

// ============================================================================
// Main Process
// ============================================================================

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error('Usage: node image-optimizer.js <input-directory> <output-directory>');
    process.exit(1);
  }

  const inputDir = path.resolve(args[0]);
  const outputDir = path.resolve(args[1]);

  console.log('🖼️  Image Optimization Started\n');
  console.log(`📁 Input:  ${inputDir}`);
  console.log(`📁 Output: ${outputDir}\n`);

  // Ensure output directory exists
  await fs.ensureDir(outputDir);

  // Find all images
  const pattern = `${inputDir}/**/*{${CONFIG.supportedFormats.join(',')}}`;
  const images = glob.sync(pattern);

  console.log(`Found ${images.length} image(s) to process\n`);

  if (images.length === 0) {
    console.log('✓ No images to optimize');
    return;
  }

  const manifest = [];
  const stats = {
    totalOriginalSize: 0,
    totalOptimizedSize: 0,
    imagesProcessed: 0,
    imagesSkipped: 0,
    errors: 0
  };

  // Process each image
  for (const imagePath of images) {
    try {
      const result = await processImage(imagePath, inputDir, outputDir);

      if (result.skipped) {
        stats.imagesSkipped++;
      } else {
        stats.totalOriginalSize += result.originalSize;
        stats.totalOptimizedSize += result.optimizedSize;
        stats.imagesProcessed++;
        manifest.push(result.manifestEntry);
      }

    } catch (error) {
      console.error(`❌ Error processing ${path.basename(imagePath)}:`, error.message);
      stats.errors++;
    }
  }

  // Generate manifest file
  if (CONFIG.generateManifest && manifest.length > 0) {
    await generateManifest(manifest, outputDir);
  }

  // Print summary
  printSummary(stats);
}

// ============================================================================
// Image Processing
// ============================================================================

/**
 * Process a single image: resize, convert formats, compress
 */
async function processImage(imagePath, inputDir, outputDir) {
  const filename = path.basename(imagePath);
  const ext = path.extname(imagePath);
  const basename = path.basename(imagePath, ext);
  const relativePath = path.relative(inputDir, path.dirname(imagePath));

  // Get original file size
  const originalSize = (await fs.stat(imagePath)).size;

  // Skip if too small
  if (originalSize < CONFIG.minFileSize) {
    console.log(`⏭️  Skipped: ${filename} (already small: ${formatBytes(originalSize)})`);
    return { skipped: true };
  }

  console.log(`\n🔄 Processing: ${filename}`);
  console.log(`   Original size: ${formatBytes(originalSize)}`);

  const outputSubdir = path.join(outputDir, relativePath);
  await fs.ensureDir(outputSubdir);

  let totalOptimizedSize = 0;
  const manifestEntry = {
    original: path.relative(outputDir, imagePath),
    basename: basename,
    sizes: {}
  };

  // Get image metadata
  const metadata = await sharp(imagePath).metadata();
  console.log(`   Dimensions: ${metadata.width}x${metadata.height}`);

  // Generate responsive sizes and formats
  for (const size of CONFIG.sizes) {
    // Skip if original is smaller than target size
    if (metadata.width < size.width) continue;

    manifestEntry.sizes[size.name] = {};

    for (const format of CONFIG.formats) {
      const outputFilename = `${basename}-${size.name}.${format}`;
      const outputPath = path.join(outputSubdir, outputFilename);

      try {
        // Resize and convert
        let pipeline = sharp(imagePath)
          .resize(size.width, null, {
            withoutEnlargement: true,
            fit: 'inside'
          });

        // Apply format-specific settings
        switch (format) {
          case 'jpeg':
            pipeline = pipeline.jpeg({
              quality: CONFIG.quality.jpeg,
              ...CONFIG.compression.jpeg
            });
            break;

          case 'webp':
            pipeline = pipeline.webp({
              quality: CONFIG.quality.webp,
              ...CONFIG.compression.webp
            });
            break;

          case 'avif':
            pipeline = pipeline.avif({
              quality: CONFIG.quality.avif,
              ...CONFIG.compression.avif
            });
            break;
        }

        // Save optimized image
        await pipeline.toFile(outputPath);

        const optimizedSize = (await fs.stat(outputPath)).size;
        totalOptimizedSize += optimizedSize;

        manifestEntry.sizes[size.name][format] = {
          path: path.relative(outputDir, outputPath),
          size: optimizedSize,
          width: size.width
        };

        const savings = ((1 - optimizedSize / originalSize) * 100).toFixed(1);
        console.log(`   ✓ ${outputFilename} - ${formatBytes(optimizedSize)} (${savings}% smaller)`);

      } catch (error) {
        console.error(`   ✗ Failed to generate ${outputFilename}:`, error.message);
      }
    }
  }

  return {
    skipped: false,
    originalSize,
    optimizedSize: totalOptimizedSize,
    manifestEntry
  };
}

/**
 * Generate image manifest JSON file
 */
async function generateManifest(manifest, outputDir) {
  const manifestPath = path.join(outputDir, 'image-manifest.json');

  const manifestData = {
    generated: new Date().toISOString(),
    config: {
      sizes: CONFIG.sizes.map(s => ({ name: s.name, width: s.width })),
      formats: CONFIG.formats,
      quality: CONFIG.quality
    },
    images: manifest
  };

  await fs.writeJson(manifestPath, manifestData, { spaces: 2 });

  console.log(`\n📄 Generated manifest: ${manifestPath}`);
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Print optimization summary
 */
function printSummary(stats) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 Optimization Summary');
  console.log('='.repeat(60));
  console.log(`✓ Images processed:  ${stats.imagesProcessed}`);
  console.log(`⏭️  Images skipped:    ${stats.imagesSkipped}`);
  console.log(`❌ Errors:           ${stats.errors}`);
  console.log(`\n📦 Total original:   ${formatBytes(stats.totalOriginalSize)}`);
  console.log(`📦 Total optimized:  ${formatBytes(stats.totalOptimizedSize)}`);

  if (stats.totalOriginalSize > 0) {
    const totalSavings = ((1 - stats.totalOptimizedSize / stats.totalOriginalSize) * 100).toFixed(1);
    const savedBytes = stats.totalOriginalSize - stats.totalOptimizedSize;
    console.log(`💾 Total saved:      ${formatBytes(savedBytes)} (${totalSavings}%)`);
  }

  console.log('='.repeat(60));
  console.log('\n✨ Image optimization complete!\n');
}

// ============================================================================
// Generate srcset Helper Function
// ============================================================================

/**
 * Generate srcset markup from manifest
 * This function can be imported and used in your application
 */
function generateSrcset(manifestEntry, sizeName) {
  if (!manifestEntry || !manifestEntry.sizes[sizeName]) {
    return null;
  }

  const sizeData = manifestEntry.sizes[sizeName];
  const srcsets = {};

  for (const [format, data] of Object.entries(sizeData)) {
    srcsets[format] = `${data.path} ${data.width}w`;
  }

  return srcsets;
}

/**
 * Generate picture element markup
 */
function generatePictureElement(manifestEntry, altText = '', className = '') {
  const sizes = ['retina-desktop', 'desktop', 'retina-tablet', 'tablet', 'retina-mobile', 'mobile'];

  let html = `<picture${className ? ` class="${className}"` : ''}>\n`;

  // AVIF sources
  for (const sizeName of sizes) {
    const srcset = generateSrcset(manifestEntry, sizeName);
    if (srcset && srcset.avif) {
      html += `  <source type="image/avif" srcset="${srcset.avif}">\n`;
    }
  }

  // WebP sources
  for (const sizeName of sizes) {
    const srcset = generateSrcset(manifestEntry, sizeName);
    if (srcset && srcset.webp) {
      html += `  <source type="image/webp" srcset="${srcset.webp}">\n`;
    }
  }

  // Fallback JPEG
  const fallbackSize = manifestEntry.sizes['mobile'] || manifestEntry.sizes['desktop'];
  const fallbackSrc = fallbackSize ? fallbackSize.jpeg.path : '';

  html += `  <img src="${fallbackSrc}" alt="${altText}" loading="lazy" decoding="async">\n`;
  html += `</picture>`;

  return html;
}

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    processImage,
    generateSrcset,
    generatePictureElement,
    formatBytes
  };
}

// Run main if executed directly
if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}
