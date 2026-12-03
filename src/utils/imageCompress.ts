/**
 * Compresses large smartphone camera photos client-side before sending to /api/extract-result
 * so mobile uploads on slower 3G/4G connections remain fast while preserving readable text.
 */
export async function prepareFilePayloadForUpload(file: File): Promise<{
  base64Data: string;
  mimeType: string;
}> {
  // PDFs or small images (< 900KB) are sent as-is
  if (file.type === 'application/pdf' || !file.type.startsWith('image/') || file.size <= 900 * 1024) {
    const base64Data = await readFileAsBase64(file);
    return {
      base64Data,
      mimeType: file.type === 'image/jpg' ? 'image/jpeg' : file.type,
    };
  }

  try {
    const dataUrl = await readFileAsDataUrl(file);
    const img = await loadImage(dataUrl);

    const maxDim = 1800;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { base64Data: await readFileAsBase64(file), mimeType: file.type };
    }

    ctx.drawImage(img, 0, 0, width, height);
    const compressedUrl = canvas.toDataURL('image/jpeg', 0.86);
    const compressedBase64 = compressedUrl.split(',')[1] || '';

    if (compressedBase64.length > 0 && compressedBase64.length * 0.75 < file.size) {
      return {
        base64Data: compressedBase64,
        mimeType: 'image/jpeg',
      };
    }
  } catch {
    // Fall back to original file if canvas decode fails
  }

  return {
    base64Data: await readFileAsBase64(file),
    mimeType: file.type === 'image/jpg' ? 'image/jpeg' : file.type,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

async function readFileAsBase64(file: File): Promise<string> {
  const dataUrl = await readFileAsDataUrl(file);
  return dataUrl.split(',')[1] || '';
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image.'));
    img.src = src;
  });
}
