# Image Converter

A Node.js script that converts all images in a folder to various formats with configurable output size and quality settings.

## Features

- Converts between multiple image formats (JPG, PNG, GIF, BMP, TIFF, SVG, WebP, AVIF)
- Output formats: WebP, JPG, PNG, AVIF, GIF, TIFF
- Configurable output dimensions with automatic aspect ratio preservation
- Adjustable quality settings for all formats
- Batch processing of entire folders
- Creates output directory automatically

## Installation

```bash
npm install
```

## Usage

### Basic conversion (to WebP)
```bash
npm run convert
```

### Convert to different formats
```bash
# Convert to JPEG
npm run convert -- --format jpg

# Convert to PNG
npm run convert -- --format png

# Convert to AVIF
npm run convert -- --format avif
```

### With custom options
```bash
# Resize to specific width (height calculated automatically)
npm run convert -- --width 800 --format jpg

# Resize to specific height (width calculated automatically)
npm run convert -- --height 600 --format png

# Resize to fit within specific dimensions
npm run convert -- --width 800 --height 600 --format webp

# Adjust quality (1-100, default: 92)
npm run convert -- --quality 90 --format jpg

# Specify custom input/output folders
npm run convert -- --input photos --output compressed --format avif

# Allow upscaling for consistent dimensions
npm run convert -- --width 800 --allow-upscale --format webp

# Combine multiple options
npm run convert -- --width 1200 --quality 95 --format webp --input photos --output compressed
```

### Command line options

- `--width <number>` - Output image width in pixels
- `--height <number>` - Output image height in pixels
- `--quality <number>` - Output quality (1-100, default: 92)
- `--format <type>` - Output format: webp, jpg, png, avif, gif, tiff (default: webp)
- `--allow-upscale` - Allow enlarging images beyond original size (default: false)
- `--input <folder>` - Input folder path (default: input)
- `--output <folder>` - Output folder path (default: output)

## How it works

1. Scans the input folder for supported image files
2. For each image, creates a converted version in the specified format
3. Maintains original aspect ratio when resizing
4. Saves converted files to the output folder with appropriate extension
5. By default, never enlarges images beyond their original size (use --allow-upscale to override)

## Requirements

- Node.js
- Images in the input folder (default: `input/`)