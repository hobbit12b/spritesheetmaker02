import { Frame, SpriteSheetSettings } from './types';

export async function extractFrames(
  videoFile: File,
  fps: number,
  startTime: number,
  endTime: number,
  onProgress: (progress: number) => void
): Promise<Frame[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(videoFile);
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = async () => {
      const duration = video.duration;
      const actualEndTime = Math.min(endTime, duration);
      const totalSeconds = actualEndTime - startTime;
      const totalFrames = Math.floor(totalSeconds * fps);
      const frames: Frame[] = [];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      let currentFrame = 0;
      const interval = 1 / fps;

      for (let time = startTime; time < actualEndTime; time += interval) {
        video.currentTime = time;
        await new Promise((r) => (video.onseeked = r));

        ctx.drawImage(video, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const trimmedBox = getTrimmedBox(imageData);

        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
        if (blob) {
          frames.push({
            id: crypto.randomUUID(),
            blob,
            url: URL.createObjectURL(blob),
            index: currentFrame,
            originalWidth: video.videoWidth,
            originalHeight: video.videoHeight,
            trimmedBox,
            durationMultiplier: 1,
            offset: { x: 0, y: 0 }
          });
        }

        currentFrame++;
        onProgress(Math.min(1, currentFrame / totalFrames));
      }

      URL.revokeObjectURL(video.src);
      resolve(frames);
    };

    video.onerror = () => reject(new Error('Error loading video'));
  });
}

export function getTrimmedBox(imageData: ImageData, threshold = 10) {
  const { width, height, data } = imageData;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  let found = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      // If the image is fully opaque (like from a video), we might need to check color difference
      // or assume the user will use background removal later.
      // For now, let's assume alpha if it exists, otherwise we'd need a more complex "subject" detection.
      if (alpha > threshold) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  if (!found) return { x: 0, y: 0, w: width, h: height };
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

export async function removeBackground(
  frame: Frame, 
  chromaColor: string, 
  tolerance: number,
  edgePasses: number = 0,
  edgeSmooth: number = 0
): Promise<Frame> {
  const img = new Image();
  img.src = frame.url;
  await new Promise((r) => (img.onload = r));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return frame;

  canvas.width = frame.originalWidth;
  canvas.height = frame.originalHeight;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = imageData;

  // Convert hex to RGB with fallback
  const hex = chromaColor.replace('#', '');
  const r_hex = hex.substring(0, 2);
  const g_hex = hex.substring(2, 4);
  const b_hex = hex.substring(4, 6);
  
  const targetR = r_hex ? parseInt(r_hex, 16) : 0;
  const targetG = g_hex ? parseInt(g_hex, 16) : 0;
  const targetB = b_hex ? parseInt(b_hex, 16) : 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Euclidean distance in RGB space
    const diff = Math.sqrt(
      Math.pow(r - targetR, 2) +
      Math.pow(g - targetG, 2) +
      Math.pow(b - targetB, 2)
    );

    if (diff < tolerance) {
      data[i + 3] = 0;
    } else if (diff < tolerance + 20) {
      // Soft transition
      const alpha = ((diff - tolerance) / 20) * 255;
      data[i + 3] = Math.min(data[i + 3], alpha);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  
  // Optional: Edge smoothing (feathering the alpha channel)
  if (edgePasses > 0 && edgeSmooth > 0) {
    // Create a temporary canvas for the alpha mask
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = canvas.width;
    maskCanvas.height = canvas.height;
    const maskCtx = maskCanvas.getContext('2d');
    if (maskCtx) {
      // Draw the current alpha channel as a grayscale mask
      maskCtx.drawImage(canvas, 0, 0);
      maskCtx.globalCompositeOperation = 'source-in';
      maskCtx.fillStyle = 'white';
      maskCtx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Blur the mask
      maskCtx.filter = `blur(${edgeSmooth}px)`;
      maskCtx.drawImage(maskCanvas, 0, 0);
      
      // Apply the blurred mask back to the original colors
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(maskCanvas, 0, 0);
    }
  }

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) return frame;

  const newUrl = URL.createObjectURL(blob);
  const newImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const trimmedBox = getTrimmedBox(newImageData);

  return {
    ...frame,
    blob,
    url: newUrl,
    trimmedBox
  };
}

export async function areFramesSimilar(frameA: Frame, frameB: Frame, threshold = 0.005): Promise<boolean> {
  const imgA = new Image();
  imgA.src = frameA.url;
  const imgB = new Image();
  imgB.src = frameB.url;

  await Promise.all([
    new Promise(r => imgA.onload = r),
    new Promise(r => imgB.onload = r)
  ]);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;

  // Use a slightly larger scale for better precision
  canvas.width = 128;
  canvas.height = 128;

  ctx.drawImage(imgA, 0, 0, 128, 128);
  const dataA = ctx.getImageData(0, 0, 128, 128).data;

  ctx.clearRect(0, 0, 128, 128);
  ctx.drawImage(imgB, 0, 0, 128, 128);
  const dataB = ctx.getImageData(0, 0, 128, 128).data;

  let diff = 0;
  for (let i = 0; i < dataA.length; i += 4) {
    // Compare RGB and Alpha
    diff += Math.abs(dataA[i] - dataB[i]);
    diff += Math.abs(dataA[i+1] - dataB[i+1]);
    diff += Math.abs(dataA[i+2] - dataB[i+2]);
    diff += Math.abs(dataA[i+3] - dataB[i+3]);
  }

  const maxDiff = 128 * 128 * 4 * 255;
  const result = (diff / maxDiff);
  
  return result < threshold;
}

export function isPowerOfTwo(n: number) {
  return n > 0 && (n & (n - 1)) === 0;
}

export function getNextPowerOfTwo(n: number) {
  return Math.pow(2, Math.ceil(Math.log2(n)));
}

export async function generateSpriteSheet(
  frames: Frame[],
  settings: SpriteSheetSettings
): Promise<string> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const cellWidth = settings.frameSize.width + settings.padding * 2;
  const cellHeight = settings.frameSize.height + settings.padding * 2;
  const rows = Math.ceil(frames.length / settings.columns);
  
  canvas.width = settings.columns * cellWidth;
  canvas.height = rows * cellHeight;

  // Load all images
  const images = await Promise.all(
    frames.map(frame => new Promise<HTMLImageElement>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.src = frame.url;
    }))
  );

  frames.forEach((frame, i) => {
    const img = images[i];
    const col = i % settings.columns;
    const row = Math.floor(i / settings.columns);
    const cellX = col * cellWidth;
    const cellY = row * cellHeight;

    // Calculate center position within the cell
    const targetX = cellX + settings.padding + (settings.frameSize.width - img.width) / 2 + frame.offset.x;
    const targetY = cellY + settings.padding + (settings.frameSize.height - img.height) / 2 + frame.offset.y;

    ctx.drawImage(img, targetX, targetY);
  });

  return canvas.toDataURL('image/png');
}
