// ─── Image Validation & Compression Utilities ───

export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_DIMENSION = 4096;

export function validateImageFile(file) {
  const errors = [];

  if (!ALLOWED_TYPES.includes(file.type)) {
    errors.push(`Unsupported format: ${file.type.split('/')[1] || 'unknown'}. Use JPEG, PNG, or WebP.`);
  }

  if (file.size > MAX_FILE_SIZE) {
    const sizeMB = (file.size / 1024 / 1024).toFixed(1);
    errors.push(`File too large (${sizeMB}MB). Maximum is 10MB.`);
  }

  return { valid: errors.length === 0, errors };
}

export function getFileInfo(file) {
  return {
    name: file.name,
    type: file.type,
    sizeMB: (file.size / 1024 / 1024).toFixed(1),
    sizeBytes: file.size,
  };
}

export function createThumbnail(dataUrl, maxSize = 150, quality = 0.7) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;
      if (width > height) {
        if (width > maxSize) { height = (height * maxSize) / width; width = maxSize; }
      } else {
        if (height > maxSize) { width = (width * maxSize) / height; height = maxSize; }
      }
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export function compressImage(dataUrl, maxWidth = 1920, quality = 0.85) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve({
        dataUrl: canvas.toDataURL('image/jpeg', quality),
        width: Math.round(width),
        height: Math.round(height),
      });
    };
    img.src = dataUrl;
  });
}
