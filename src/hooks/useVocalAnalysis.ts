import { useState, useEffect, useRef, useCallback } from 'react';

interface VocalAnalysisResult {
  transcript: string[];
  currentSentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  currentTone: string;
  isConnected: boolean;
  error: string | null;
}

interface AssemblyAIMessage {
  message_type: 'SessionBegins' | 'PartialTranscript' | 'FinalTranscript' | 'SessionTerminated';
  text?: string;
  confidence?: number;
  words?: Array<{
    text: string;
    start: number;
    end: number;
    confidence: number;
  }>;
  sentiment_analysis_results?: Array<{
    text: string;
    sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    confidence: number;
  }>;
}

export function useVocalAnalysis(): VocalAnalysisResult {
  const [transcript, setTranscript] = useState<string[]>([]);
  const [currentSentiment, setCurrentSentiment] = useState<'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'>('NEUTRAL');
  const [currentTone, setCurrentTone] = useState<string>('neutral');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef<number>(0);

  const MAX_RECONNECT_ATTEMPTS = 5;
  const RECONNECT_DELAY = 2000;

  // Function to get AssemblyAI token
  const getAssemblyAIToken = useCallback(async (): Promise<string> => {
    try {
      const response = await fetch('/api/assemblyai_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Token generation failed: ${response.status}`);
      }

      const data = await response.json();
      return data.token;
    } catch (err) {
      throw new Error(`Failed to get AssemblyAI token: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }, []);

  // Function to establish WebSocket connection
  const connectWebSocket = useCallback(async () => {
    try {
      setError(null);
      
      const token = await getAssemblyAIToken();
      
      // AssemblyAI real-time WebSocket endpoint
      const wsUrl = `wss://api.assemblyai.com/v2/realtime/ws?sample_rate=16000&token=${token}`;
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('AssemblyAI WebSocket connected');
        setIsConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0;
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: AssemblyAIMessage = JSON.parse(event.data);
          
          switch (message.message_type) {
            case 'SessionBegins':
              console.log('AssemblyAI session started');
              break;
              
            case 'PartialTranscript':
              // Handle partial transcripts for real-time display
              if (message.text && message.text.trim()) {
                // Update current partial transcript without adding to history
                console.log('Partial transcript:', message.text);
              }
              break;
              
            case 'FinalTranscript':
              // Handle final transcripts
              if (message.text && message.text.trim()) {
                setTranscript(prev => [...prev, message.text!]);
                
                // Process sentiment analysis if available
                if (message.sentiment_analysis_results && message.sentiment_analysis_results.length > 0) {
                  const sentimentResult = message.sentiment_analysis_results[0];
                  setCurrentSentiment(sentimentResult.sentiment);
                  
                  // Derive tone from sentiment and confidence
                  const tone = deriveToneFromSentiment(sentimentResult.sentiment, sentimentResult.confidence);
                  setCurrentTone(tone);
                }
              }
              break;
              
            case 'SessionTerminated':
              console.log('AssemblyAI session terminated');
              setIsConnected(false);
              break;
              
            default:
              console.log('Unknown message type:', message.message_type);
          }
        } catch (err) {
          console.error('Error processing WebSocket message:', err);
          setError('Error processing audio analysis data');
        }
      };

      wsRef.current.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError('WebSocket connection error');
        setIsConnected(false);
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        
        // Attempt to reconnect if not a normal closure
        if (event.code !== 1000 && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current++;
          console.log(`Attempting to reconnect (${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connectWebSocket();
          }, RECONNECT_DELAY);
        } else if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
          setError('Maximum reconnection attempts reached');
        }
      };

    } catch (err) {
      console.error('Failed to connect WebSocket:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to audio analysis service');
      setIsConnected(false);
    }
  }, [getAssemblyAIToken]);

  // Function to derive tone from sentiment analysis
  const deriveToneFromSentiment = (sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', confidence: number): string => {
    if (confidence < 0.5) {
      return 'uncertain';
    }
    
    switch (sentiment) {
      case 'POSITIVE':
        return confidence > 0.8 ? 'enthusiastic' : 'positive';
      case 'NEGATIVE':
        return confidence > 0.8 ? 'distressed' : 'concerned';
      case 'NEUTRAL':
        return 'calm';
      default:
        return 'neutral';
    }
  };

  // Function to capture microphone stream
  const startMicrophoneCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      mediaStreamRef.current = stream;

      // Create MediaRecorder to capture audio data
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          // Convert blob to array buffer and send to WebSocket
          event.data.arrayBuffer().then((buffer) => {
            wsRef.current?.send(buffer);
          });
        }
      };

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event);
        setError('Microphone recording error');
      };

      // Start recording with small time slices for real-time processing
      mediaRecorder.start(100); // 100ms chunks

    } catch (err) {
      console.error('Failed to access microphone:', err);
      setError('Failed to access microphone. Please check permissions.');
    }
  }, []);

  // Initialize connection and microphone capture
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      if (!mounted) return;
      
      try {
        await connectWebSocket();
        
        // Wait a bit for WebSocket to be ready before starting microphone
        setTimeout(() => {
          if (mounted && wsRef.current?.readyState === WebSocket.OPEN) {
            startMicrophoneCapture();
          }
        }, 1000);
      } catch (err) {
        console.error('Failed to initialize vocal analysis:', err);
        if (mounted) {
          setError('Failed to initialize audio analysis');
        }
      }
    };

    initialize();

    return () => {
      mounted = false;
      
      // Cleanup function
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      
      if (wsRef.current) {
        wsRef.current.close(1000, 'Component unmounting');
      }
    };
  }, [connectWebSocket, startMicrophoneCapture]);

  return {
    transcript,
    currentSentiment,
    currentTone,
    isConnected,
    error,
  };
}