#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { Command } = require('commander');

const program = new Command();

program
  .name('image-converter')
  .description('Convert all images in the input folder to specified format')
  .option('-w, --width <number>', 'output image width in pixels')
  .option('-h, --height <number>', 'output image height in pixels')
  .option('-q, --quality <number>', 'output quality (1-100, default: 92)', '92')
  .option('-f, --format <type>', 'output format (webp, jpg, png, avif, gif, tiff, default: webp)', 'webp')
  .option('--allow-upscale', 'allow enlarging images beyond original size')
  .option('-i, --input <folder>', 'input folder path', 'input')
  .option('-o, --output <folder>', 'output folder path', 'output')
  .parse();

const options = program.opts();

const inputFolder = options.input;
const outputFolder = options.output;
const quality = parseInt(options.quality);
const outputFormat = options.format.toLowerCase();
const width = options.width ? parseInt(options.width) : null;
const height = options.height ? parseInt(options.height) : null;
const allowUpscale = options.allowUpscale;

if (!fs.existsSync(inputFolder)) {
  console.error(`Error: Input folder "${inputFolder}" does not exist.`);
  process.exit(1);
}

if (!fs.existsSync(outputFolder)) {
  fs.mkdirSync(outputFolder, { recursive: true });
  console.log(`Created output folder: ${outputFolder}`);
}

const supportedInputFormats = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.svg', '.webp', '.avif'];
const supportedOutputFormats = ['webp', 'jpg', 'jpeg', 'png', 'avif', 'gif', 'tiff'];

if (!supportedOutputFormats.includes(outputFormat)) {
  console.error(`Error: Unsupported output format "${outputFormat}".`);
  console.error(`Supported formats: ${supportedOutputFormats.join(', ')}`);
  process.exit(1);
}

async function convertImage(inputPath, outputPath) {
  try {
    let pipeline = sharp(inputPath);

    if (width || height) {
      pipeline = pipeline.resize(width, height, {
        fit: 'inside',
        withoutEnlargement: !allowUpscale
      });
    }

    let outputPipeline = pipeline;

    switch (outputFormat) {
      case 'webp':
        outputPipeline = pipeline.webp({ quality });
        break;
      case 'jpg':
      case 'jpeg':
        outputPipeline = pipeline.jpeg({ quality });
        break;
      case 'png':
        outputPipeline = pipeline.png({ quality: Math.round(quality / 10) }); // PNG quality is 1-10
        break;
      case 'avif':
        outputPipeline = pipeline.avif({ quality });
        break;
      case 'gif':
        outputPipeline = pipeline.gif();
        break;
      case 'tiff':
        outputPipeline = pipeline.tiff({ quality });
        break;
      default:
        outputPipeline = pipeline.webp({ quality });
    }

    await outputPipeline.toFile(outputPath);

    console.log(`✓ Converted: ${path.basename(inputPath)} -> ${path.basename(outputPath)}`);
  } catch (error) {
    console.error(`✗ Failed to convert ${path.basename(inputPath)}: ${error.message}`);
  }
}

async function processImages() {
  try {
    const files = fs.readdirSync(inputFolder);
    const imageFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return supportedInputFormats.includes(ext);
    });

    if (imageFiles.length === 0) {
      console.log(`No supported image files found in "${inputFolder}".`);
      console.log(`Supported formats: ${supportedInputFormats.join(', ')}`);
      return;
    }

    console.log(`Found ${imageFiles.length} image(s) to convert...`);
    console.log(`Output format: ${outputFormat.toUpperCase()}`);
    console.log(`Quality: ${quality}%`);
    if (width || height) {
      console.log(`Output size: ${width || 'auto'} x ${height || 'auto'} pixels`);
    }
    console.log('');

    for (const file of imageFiles) {
      const inputPath = path.join(inputFolder, file);
      const nameWithoutExt = path.parse(file).name;
      const outputPath = path.join(outputFolder, `${nameWithoutExt}.${outputFormat}`);

      await convertImage(inputPath, outputPath);
    }

    console.log('');
    console.log(`✓ Conversion complete! ${imageFiles.length} image(s) processed.`);
    console.log(`Output saved to: ${outputFolder}`);
  } catch (error) {
    console.error(`Error processing images: ${error.message}`);
    process.exit(1);
  }
}

processImages();