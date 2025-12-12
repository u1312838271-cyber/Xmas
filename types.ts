export interface ProcessingState {
  isProcessing: boolean;
  statusMessage: string;
}

export interface VisionServiceConfig {
  wasmPath: string;
  modelAssetPath: string;
}

export type SegmentationResult = string | null; // Data URL of the segmented image