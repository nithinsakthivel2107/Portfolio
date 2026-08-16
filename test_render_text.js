const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

// We will render text pixels using pure mathematical font rasterization or bitmap
// In node, we can test on all 75 frames and produce 75 background-masked frames!
// When the user scrolls to the poster section, we can render the text directly behind the head.

const inputDir = path.join(__dirname, 'ezgif-split');
const outputDir = path.join(__dirname, 'ezgif-composite');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

console.log('Testing behind-the-head text composite...');
