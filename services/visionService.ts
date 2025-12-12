import { ImageSegmenter, FilesetResolver } from '@mediapipe/tasks-vision';

let imageSegmenter: ImageSegmenter | null = null;
let runningMode: 'IMAGE' = 'IMAGE';

/**
 * Initializes the MediaPipe Image Segmenter.
 * Downloads the WASM files and the model.
 */
export const initVision = async (): Promise<void> => {
  if (imageSegmenter) return;

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
  );

  imageSegmenter = await ImageSegmenter.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/image_segmenter/deeplab_v3/float32/1/deeplab_v3.tflite",
      delegate: "GPU",
    },
    runningMode: runningMode,
    outputCategoryMask: true,
    outputConfidenceMask: false,
  });
};

/**
 * Processes an uploaded image file, removes the background,
 * and returns a PNG Data URL of the segmented subject.
 */
export const removeBackground = async (file: File): Promise<string> => {
  if (!imageSegmenter) {
    throw new Error("Vision service not initialized");
  }

  // 1. Load file into an HTMLImageElement
  const img = new Image();
  const imageUrl = URL.createObjectURL(file);
  
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  // 2. Perform Segmentation
  const result = imageSegmenter.segment(img);
  const categoryMask = result.categoryMask as Float32Array | Uint8Array;

  // 3. Draw to Canvas using the mask
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) throw new Error("Could not get canvas context");

  // Draw original image
  ctx.drawImage(img, 0, 0);

  // Get image data
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Apply mask: Make background pixels transparent
  // DeepLabV3 usually assigns 0 to background, others to classes.
  // We keep anything that is NOT 0 (background).
  for (let i = 0; i < categoryMask.length; i++) {
    const opacity = categoryMask[i] > 0 ? 255 : 0; // If index > 0, it's a person/object
    data[i * 4 + 3] = opacity; // Set Alpha channel
  }

  ctx.putImageData(imageData, 0, 0);

  // Cleanup
  URL.revokeObjectURL(imageUrl);

  // Return base64 PNG
  return canvas.toDataURL('image/png');
};