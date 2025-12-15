export enum ButterflyType {
  HEAD = 'HEAD',
  LEFT_SHOULDER = 'LEFT_SHOULDER',
  RIGHT_SHOULDER = 'RIGHT_SHOULDER',
  LEFT_HAND = 'LEFT_HAND',
  RIGHT_HAND = 'RIGHT_HAND'
}

export interface ButterflyConfig {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  wingPattern: 'monarch' | 'swallowtail' | 'morpho' | 'simple';
  size: number;
  flapSpeed: number;
}

export interface LandmarkPosition {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface TrackingData {
  nose: LandmarkPosition;
  leftShoulder: LandmarkPosition;
  rightShoulder: LandmarkPosition;
  leftIndex: LandmarkPosition;
  rightIndex: LandmarkPosition;
}

// MediaPipe Types (Simplified for window access)
export interface MPResults {
  poseLandmarks: { x: number; y: number; z: number; visibility: number }[];
}

declare global {
  interface Window {
    Pose: any;
    Camera: any;
  }
}