/**
 * Validates if an image looks like a fingerprint
 * Checks for characteristics typical of fingerprint images:
 * - Grayscale or near-grayscale
 * - High contrast patterns
 * - Appropriate aspect ratio
 * - Ridge-like patterns
 */

export const validateFingerprintImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Set canvas dimensions
          canvas.width = img.width;
          canvas.height = img.height;
          
          // Draw image to canvas
          ctx.drawImage(img, 0, 0);
          
          // Get image data
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          
          // Validation checks
          const checks = {
            isGrayscale: checkGrayscale(data),
            hasContrast: checkContrast(data),
            hasValidRatio: checkAspectRatio(img.width, img.height),
            hasValidSize: checkImageSize(img.width, img.height),
            hasPatterns: checkForPatterns(data, img.width, img.height)
          };
          
          // Calculate confidence score
          const score = calculateConfidence(checks);
          
          resolve({
            isValid: score >= 0.5, // 50% confidence threshold (more lenient)
            score: score,
            checks: checks,
            message: getValidationMessage(score, checks)
          });
        } catch (error) {
          reject(new Error('Failed to analyze image'));
        }
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
      
      img.src = e.target.result;
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsDataURL(file);
  });
};

// Check if image is predominantly grayscale
const checkGrayscale = (data) => {
  let grayscalePixels = 0;
  const sampleSize = Math.min(10000, data.length / 4); // Sample for performance
  const step = Math.floor(data.length / (sampleSize * 4));
  
  for (let i = 0; i < data.length; i += step * 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Check if RGB values are similar (grayscale characteristic)
    const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
    
    if (maxDiff < 30) { // Tolerance for near-grayscale
      grayscalePixels++;
    }
  }
  
  const grayscaleRatio = grayscalePixels / sampleSize;
  return grayscaleRatio > 0.5; // 50% should be grayscale (more lenient for real fingerprints)
};

// Check for high contrast (fingerprints have distinct ridges and valleys)
const checkContrast = (data) => {
  let brightnessSum = 0;
  let brightnessSquaredSum = 0;
  const sampleSize = Math.min(10000, data.length / 4);
  const step = Math.floor(data.length / (sampleSize * 4));
  let count = 0;
  
  for (let i = 0; i < data.length; i += step * 4) {
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    brightnessSum += brightness;
    brightnessSquaredSum += brightness * brightness;
    count++;
  }
  
  const mean = brightnessSum / count;
  const variance = (brightnessSquaredSum / count) - (mean * mean);
  const stdDev = Math.sqrt(variance);
  
  // Fingerprints typically have good contrast (high standard deviation)
  return stdDev > 20; // Lowered threshold to accept lighter fingerprints
};

// Check aspect ratio (fingerprints are usually not extremely wide or tall)
const checkAspectRatio = (width, height) => {
  const ratio = width / height;
  // Accept ratios between 1:3 and 3:1
  return ratio >= 0.33 && ratio <= 3.0;
};

// Check image size (too small images are likely not fingerprints)
const checkImageSize = (width, height) => {
  const pixels = width * height;
  // Minimum 100x100, maximum 5000x5000
  return pixels >= 10000 && pixels <= 25000000;
};

// Check for pattern characteristics
const checkForPatterns = (data, width, height) => {
  // Sample center region of image
  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);
  const sampleRadius = Math.min(50, Math.min(width, height) / 4);
  
  let edgeCount = 0;
  let sampleCount = 0;
  
  // Simple edge detection in center region
  for (let y = centerY - sampleRadius; y < centerY + sampleRadius; y += 3) {
    for (let x = centerX - sampleRadius; x < centerX + sampleRadius; x += 3) {
      if (x < 0 || x >= width - 1 || y < 0 || y >= height - 1) continue;
      
      const idx = (y * width + x) * 4;
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      
      const idxRight = (y * width + x + 1) * 4;
      const brightnessRight = (data[idxRight] + data[idxRight + 1] + data[idxRight + 2]) / 3;
      
      const idxDown = ((y + 1) * width + x) * 4;
      const brightnessDown = (data[idxDown] + data[idxDown + 1] + data[idxDown + 2]) / 3;
      
      // Check for edges (significant brightness changes)
      if (Math.abs(brightness - brightnessRight) > 30 || Math.abs(brightness - brightnessDown) > 30) {
        edgeCount++;
      }
      
      sampleCount++;
    }
  }
  
  const edgeRatio = edgeCount / sampleCount;
  // Fingerprints should have a moderate amount of edges (ridge patterns)
  return edgeRatio > 0.10 && edgeRatio < 0.7; // More lenient range
};

// Calculate overall confidence score
const calculateConfidence = (checks) => {
  let score = 0;
  let weights = {
    isGrayscale: 0.20,  // Reduced weight
    hasContrast: 0.20,   // Reduced weight
    hasValidRatio: 0.15,
    hasValidSize: 0.15,  // Increased weight
    hasPatterns: 0.30    // Increased weight for patterns (most important)
  };
  
  Object.keys(checks).forEach(key => {
    if (checks[key]) {
      score += weights[key];
    }
  });
  
  return score;
};

// Generate user-friendly validation message
const getValidationMessage = (score, checks) => {
  if (score >= 0.7) {
    return 'Valid fingerprint image detected';
  } else if (score >= 0.5) {
    return 'Fingerprint image accepted';
  } else {
    const failures = [];
    if (!checks.isGrayscale) failures.push('not grayscale/monochrome');
    if (!checks.hasContrast) failures.push('insufficient contrast');
    if (!checks.hasPatterns) failures.push('no fingerprint ridge patterns detected');
    if (!checks.hasValidSize) failures.push('invalid image dimensions');
    if (!checks.hasValidRatio) failures.push('unusual aspect ratio');
    
    return `Image rejected: ${failures.join(', ')}. Please upload a clear fingerprint image.`;
  }
};
