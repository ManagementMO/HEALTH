import { renderHook } from '@testing-library/react';
import { RefObject } from 'react';
import { useFacialAnalysis } from '../useFacialAnalysis';

// Mock face-api.js
jest.mock('face-api.js', () => ({
  nets: {
    tinyFaceDetector: {
      loadFromUri: jest.fn().mockResolvedValue(undefined),
    },
    faceExpressionNet: {
      loadFromUri: jest.fn().mockResolvedValue(undefined),
    },
  },
  detectAllFaces: jest.fn(),
  TinyFaceDetectorOptions: jest.fn(),
}));

describe('useFacialAnalysis', () => {
  let mockVideoRef: RefObject<HTMLVideoElement>;
  let mockVideo: Partial<HTMLVideoElement>;

  beforeEach(() => {
    mockVideo = {
      videoWidth: 640,
      videoHeight: 480,
      paused: false,
      ended: false,
      readyState: 4, // HAVE_ENOUGH_DATA
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };

    mockVideoRef = {
      current: mockVideo as HTMLVideoElement,
    };

    // Clear all mocks
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useFacialAnalysis(mockVideoRef));

    expect(result.current.detectedEmotion).toBe('neutral');
    expect(result.current.confidence).toBe(0);
    expect(result.current.isAnalyzing).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should handle video ref being null', () => {
    const nullVideoRef: RefObject<HTMLVideoElement> = { current: null };
    const { result } = renderHook(() => useFacialAnalysis(nullVideoRef));

    expect(result.current.detectedEmotion).toBe('neutral');
    expect(result.current.confidence).toBe(0);
    expect(result.current.isAnalyzing).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should return correct interface structure', () => {
    const { result } = renderHook(() => useFacialAnalysis(mockVideoRef));

    expect(result.current).toHaveProperty('detectedEmotion');
    expect(result.current).toHaveProperty('confidence');
    expect(result.current).toHaveProperty('isAnalyzing');
    expect(result.current).toHaveProperty('error');

    expect(typeof result.current.detectedEmotion).toBe('string');
    expect(typeof result.current.confidence).toBe('number');
    expect(typeof result.current.isAnalyzing).toBe('boolean');
    expect(result.current.error === null || typeof result.current.error === 'string').toBe(true);
  });

  it('should handle model loading errors gracefully', async () => {
    const faceapi = require('face-api.js');
    faceapi.nets.tinyFaceDetector.loadFromUri.mockRejectedValue(new Error('Model load failed'));

    const { result } = renderHook(() => useFacialAnalysis(mockVideoRef));

    // Wait for async operations
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.error).toContain('Failed to load facial analysis models');
  });
});