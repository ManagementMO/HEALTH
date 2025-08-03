import { useState, useEffect, useRef, useCallback, RefObject } from 'react';
import * as faceapi from 'face-api.js';

interface FacialAnalysisResult {
  detectedEmotion: string;
  confidence: number;
  isAnalyzing: boolean;
  error: string | null;
}

interface EmotionData {
  emotion: string;
  confidence: number;
  timestamp: number;
}

export function useFacialAnalysis(videoRef: RefObject<HTMLVideoElement>): FacialAnalysisResult {
  const [detectedEmotion, setDetectedEmotion] = useState<string>('neutral');
  const [confidence, setConfidence] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const modelsLoadedRef = useRef<boolean>(false);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastAnalysisRef = useRef<number>(0);
  const emotionHistoryRef = useRef<EmotionData[]>([]);

  // Frame rate control - analyze at 10-15 FPS for performance optimization
  const ANALYSIS_INTERVAL = 75; // ~13 FPS (1000ms / 13 ≈ 75ms)
  const EMOTION_HISTORY_SIZE = 5; // Keep last 5 detections for smoothing

  // Load face-api.js models
  const loadModels = useCallback(async () => {
    try {
      setError(null);
      
      // Load required models for facial expression detection
      const MODEL_URL = '/models'; // Models should be in public/models directory
      
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);

      modelsLoadedRef.current = true;
      console.log('Face-api.js models loaded successfully');
      
    } catch (err) {
      console.error('Failed to load face-api.js models:', err);
      setError('Failed to load facial analysis models. Please ensure model files are available.');
      modelsLoadedRef.current = false;
    }
  }, []);

  // Extract primary emotion from face-api.js detection results
  const extractPrimaryEmotion = useCallback((expressions: faceapi.FaceExpressions): { emotion: string; confidence: number } => {
    const emotions = [
      { name: 'happy', value: expressions.happy },
      { name: 'sad', value: expressions.sad },
      { name: 'angry', value: expressions.angry },
      { name: 'fearful', value: expressions.fearful },
      { name: 'disgusted', value: expressions.disgusted },
      { name: 'surprised', value: expressions.surprised },
      { name: 'neutral', value: expressions.neutral },
    ];

    // Find emotion with highest confidence
    const primaryEmotion = emotions.reduce((prev, current) => 
      current.value > prev.value ? current : prev
    );

    return {
      emotion: primaryEmotion.name,
      confidence: primaryEmotion.value,
    };
  }, []);

  // Smooth emotion detection using recent history
  const smoothEmotionDetection = useCallback((newEmotion: EmotionData): EmotionData => {
    // Add new detection to history
    emotionHistoryRef.current.push(newEmotion);
    
    // Keep only recent detections
    if (emotionHistoryRef.current.length > EMOTION_HISTORY_SIZE) {
      emotionHistoryRef.current.shift();
    }

    // If we don't have enough history, return the new emotion
    if (emotionHistoryRef.current.length < 3) {
      return newEmotion;
    }

    // Calculate weighted average of recent emotions
    const emotionCounts: { [key: string]: { count: number; totalConfidence: number } } = {};
    
    emotionHistoryRef.current.forEach((detection, index) => {
      const weight = (index + 1) / emotionHistoryRef.current.length; // More recent = higher weight
      
      if (!emotionCounts[detection.emotion]) {
        emotionCounts[detection.emotion] = { count: 0, totalConfidence: 0 };
      }
      
      emotionCounts[detection.emotion].count += weight;
      emotionCounts[detection.emotion].totalConfidence += detection.confidence * weight;
    });

    // Find most frequent emotion with highest average confidence
    let bestEmotion = newEmotion.emotion;
    let bestScore = 0;

    Object.entries(emotionCounts).forEach(([emotion, data]) => {
      const avgConfidence = data.totalConfidence / data.count;
      const score = data.count * avgConfidence;
      
      if (score > bestScore) {
        bestScore = score;
        bestEmotion = emotion;
      }
    });

    return {
      emotion: bestEmotion,
      confidence: emotionCounts[bestEmotion].totalConfidence / emotionCounts[bestEmotion].count,
      timestamp: newEmotion.timestamp,
    };
  }, []);

  // Perform facial expression detection
  const detectFacialExpressions = useCallback(async () => {
    if (!videoRef.current || !modelsLoadedRef.current) {
      return;
    }

    const video = videoRef.current;
    
    // Check if video is ready and has valid dimensions
    if (video.videoWidth === 0 || video.videoHeight === 0 || video.paused || video.ended) {
      return;
    }

    // Performance optimization: limit analysis frequency
    const now = Date.now();
    if (now - lastAnalysisRef.current < ANALYSIS_INTERVAL) {
      return;
    }
    lastAnalysisRef.current = now;

    try {
      // Detect faces with expressions using TinyFaceDetector for better performance
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({
          inputSize: 224, // Smaller input size for better performance
          scoreThreshold: 0.5,
        }))
        .withFaceExpressions();

      if (detections && detections.length > 0) {
        // Use the first detected face (assuming single person in video call)
        const detection = detections[0];
        const { emotion, confidence: rawConfidence } = extractPrimaryEmotion(detection.expressions);
        
        // Only update if confidence is reasonable (> 0.3)
        if (rawConfidence > 0.3) {
          const emotionData: EmotionData = {
            emotion,
            confidence: rawConfidence,
            timestamp: now,
          };

          // Apply smoothing to reduce noise
          const smoothedEmotion = smoothEmotionDetection(emotionData);
          
          setDetectedEmotion(smoothedEmotion.emotion);
          setConfidence(smoothedEmotion.confidence);
          setError(null);
        }
      } else {
        // No face detected - this is normal and not an error
        // Keep previous emotion but reduce confidence slightly
        setConfidence(prev => Math.max(0, prev * 0.95));
      }
      
    } catch (err) {
      console.error('Error during facial expression detection:', err);
      setError('Error analyzing facial expressions');
    }
  }, [videoRef, extractPrimaryEmotion, smoothEmotionDetection]);

  // Start continuous facial expression detection
  const startAnalysis = useCallback(() => {
    if (!modelsLoadedRef.current || analysisIntervalRef.current) {
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    // Use setInterval for consistent frame rate control
    analysisIntervalRef.current = setInterval(() => {
      detectFacialExpressions();
    }, ANALYSIS_INTERVAL);

    console.log('Started facial expression analysis');
  }, [detectFacialExpressions]);

  // Stop facial expression detection
  const stopAnalysis = useCallback(() => {
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    
    setIsAnalyzing(false);
    console.log('Stopped facial expression analysis');
  }, []);

  // Initialize models and start analysis when video is ready
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      if (!mounted) return;

      try {
        await loadModels();
        
        if (mounted && videoRef.current) {
          // Wait for video to be ready
          const video = videoRef.current;
          
          const handleVideoReady = () => {
            if (mounted && modelsLoadedRef.current) {
              startAnalysis();
            }
          };

          // Check if video is already ready
          if (video.readyState >= 2) { // HAVE_CURRENT_DATA
            handleVideoReady();
          } else {
            video.addEventListener('loadeddata', handleVideoReady);
            
            // Cleanup listener
            return () => {
              video.removeEventListener('loadeddata', handleVideoReady);
            };
          }
        }
      } catch (err) {
        console.error('Failed to initialize facial analysis:', err);
        if (mounted) {
          setError('Failed to initialize facial analysis');
        }
      }
    };

    initialize();

    return () => {
      mounted = false;
      stopAnalysis();
    };
  }, [videoRef, loadModels, startAnalysis, stopAnalysis]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAnalysis();
      emotionHistoryRef.current = [];
    };
  }, [stopAnalysis]);

  return {
    detectedEmotion,
    confidence,
    isAnalyzing,
    error,
  };
}