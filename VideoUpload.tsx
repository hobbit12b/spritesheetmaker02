export interface Frame {
  id: string;
  blob: Blob;
  url: string;
  index: number;
  originalWidth: number;
  originalHeight: number;
  trimmedBox?: { x: number; y: number; w: number; h: number };
  durationMultiplier: number;
  offset: { x: number; y: number }; // Individual frame offset for fine-tuning
}

export interface SpriteSheetSettings {
  fps: number;
  columns: number;
  frameSize: { width: number; height: number };
  padding: number;
  anchor: 'center' | 'bottom-center' | 'top-left' | 'custom';
  customPivot: { x: number; y: number };
  removeBackground: boolean;
  bgThreshold: number;
  duplicateSensitivity: number;
  stabilize: boolean;
  exportFormat: 'generic' | 'phaser';
  
  // New Pro UI Settings
  chromaColor: string;
  chromaTolerance: number;
  edgeChromaPasses: number;
  edgeSmooth: number;
  previewMode: 'animation' | 'tight' | 'tight-stretch';
  aspectRatio: 'fit' | '4:3' | '16:9' | '3:4' | '9:16';
  offset: { x: number; y: number }; // Global offset
  previewBgColor: string;
  zoom: number;
  frameGridSize: number;
  
  // Analyzer Settings
  showGrid: boolean;
  analyzerZoom: number;
  guideMode: 'none' | 'grid' | 'guide';
  guidePosition: { x: number; y: number };
  showOnionSkin: boolean;
  onionOpacity: number;
}

export interface Manifest {
  frames: {
    [key: string]: {
      frame: { x: number; y: number; w: number; h: number };
      rotated: boolean;
      trimmed: boolean;
      spriteSourceSize: { x: number; y: number; w: number; h: number };
      sourceSize: { w: number; h: number };
      pivot: { x: number; y: number };
      duration?: number;
    };
  } | any[];
  meta: {
    app: string;
    version: string;
    image: string;
    format: string;
    size: { w: number; h: number };
    scale: string;
    fps?: number;
    frameWidth?: number;
    frameHeight?: number;
  };
}
