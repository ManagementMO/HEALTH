'use client';

import { useRef, useEffect, useState } from 'react';
import { useFacialAnalysis } from '../hooks/useFacialAnalysis';
import { Card, Text, Progress, Alert, Button, Group } from '@mantine/core';

export function FacialAnalysisExample() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoStarted, setIsVideoStarted] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  const { detectedEmotion, confidence, isAnalyzing, error } = useFacialAnalysis(videoRef);

  // Start video stream
  const startVideo = async () => {
    try {
      setVideoError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user' // Front-facing camera
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsVideoStarted(true);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setVideoError('Failed to access camera. Please check permissions.');
    }
  };

  // Stop video stream
  const stopVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsVideoStarted(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopVideo();
    };
  }, []);

  // Get emotion color for visual feedback
  const getEmotionColor = (emotion: string): string => {
    switch (emotion) {
      case 'happy': return 'green';
      case 'sad': return 'blue';
      case 'angry': return 'red';
      case 'fearful': return 'orange';
      case 'surprised': return 'yellow';
      case 'disgusted': return 'purple';
      default: return 'gray';
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text size="xl" fw={500} mb="md">
          Facial Expression Analysis Demo
        </Text>

        <Group mb="md">
          {!isVideoStarted ? (
            <Button onClick={startVideo} color="blue">
              Start Camera
            </Button>
          ) : (
            <Button onClick={stopVideo} color="red">
              Stop Camera
            </Button>
          )}
        </Group>

        {videoError && (
          <Alert color="red" mb="md">
            {videoError}
          </Alert>
        )}

        {error && (
          <Alert color="orange" mb="md">
            Facial Analysis Error: {error}
          </Alert>
        )}

        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          {/* Video Display */}
          <div style={{ flex: 1 }}>
            <video
              ref={videoRef}
              style={{
                width: '100%',
                maxWidth: '400px',
                height: 'auto',
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
              }}
              muted
              playsInline
            />
          </div>

          {/* Analysis Results */}
          <div style={{ flex: 1, minWidth: '300px' }}>
            <Card shadow="xs" padding="md" radius="md" withBorder>
              <Text size="lg" fw={500} mb="sm">
                Analysis Results
              </Text>

              <div style={{ marginBottom: '15px' }}>
                <Text size="sm" c="dimmed" mb={5}>
                  Status
                </Text>
                <Text size="sm" c={isAnalyzing ? 'green' : 'red'}>
                  {isAnalyzing ? 'Analyzing...' : 'Not analyzing'}
                </Text>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <Text size="sm" c="dimmed" mb={5}>
                  Detected Emotion
                </Text>
                <Text 
                  size="lg" 
                  fw={600} 
                  c={getEmotionColor(detectedEmotion)}
                  tt="capitalize"
                >
                  {detectedEmotion}
                </Text>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <Text size="sm" c="dimmed" mb={5}>
                  Confidence: {(confidence * 100).toFixed(1)}%
                </Text>
                <Progress 
                  value={confidence * 100} 
                  color={getEmotionColor(detectedEmotion)}
                  size="lg"
                  radius="md"
                />
              </div>

              <div>
                <Text size="xs" c="dimmed">
                  Analysis runs at ~13 FPS for optimal performance.
                  Emotions are smoothed over recent detections.
                </Text>
              </div>
            </Card>
          </div>
        </div>

        <Text size="sm" c="dimmed" mt="md">
          This demo shows real-time facial expression analysis using face-api.js.
          The system detects primary emotions: happy, sad, angry, fearful, surprised, disgusted, and neutral.
        </Text>
      </Card>
    </div>
  );
}