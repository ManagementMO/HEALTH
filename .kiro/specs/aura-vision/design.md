# Design Document

## Overview

Aura Vision is a Next.js-based web application that combines real-time video conferencing with AI-powered emotional analysis. The system uses LiveKit for video/audio streaming, AssemblyAI for vocal analysis, and face-api.js for facial expression detection. The architecture separates concerns between the video call interface, real-time analysis engines, and the doctor's dashboard, ensuring optimal performance and user experience.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Side"
        A[Next.js App] --> B[Video Call Interface]
        A --> C[Doctor Dashboard]
        A --> D[Analysis Hooks]
        
        B --> E[LiveKit Components]
        C --> F[Mantine UI Components]
        D --> G[face-api.js]
        D --> H[AssemblyAI WebSocket]
    end
    
    subgraph "Server Side"
        I[API Routes] --> J[LiveKit Token Generation]
        I --> K[AssemblyAI Token Generation]
    end
    
    subgraph "External Services"
        L[LiveKit Cloud]
        M[AssemblyAI API]
    end
    
    E --> L
    H --> M
    J --> L
    K --> M
```

### Technology Stack

- **Framework**: Next.js 14 with App Router and TypeScript
- **UI Library**: Mantine UI (comprehensive React component library)
- **Video/Audio**: LiveKit with @livekit/components-react
- **Vocal Analysis**: AssemblyAI real-time WebSocket API
- **Facial Analysis**: face-api.js (client-side processing)
- **Deployment**: Vercel

## Components and Interfaces

### Core Components

#### 1. Video Call Interface (`/call/[roomName]/page.tsx`)
- **Purpose**: Main call page handling both doctor and patient views
- **Key Features**:
  - Role-based rendering (doctor vs patient)
  - LiveKit room connection and management
  - Integration with analysis hooks
  - Mismatch detection logic

#### 2. Doctor Dashboard (`/components/DoctorDashboard.tsx`)
- **Purpose**: Orchestrates all analytical components for doctors
- **Key Features**:
  - Sidebar layout that doesn't obstruct video
  - Real-time data aggregation from analysis hooks
  - Alert management and display

#### 3. Analysis Components
- **SentimentGauge.tsx**: Visual sentiment indicator using Mantine RingProgress
- **LiveTranscript.tsx**: Scrollable transcript display with Mantine ScrollArea
- **EmotionalAlert.tsx**: Notification system for emotional events

### Custom Hooks

#### 1. `useVocalAnalysis.ts`
```typescript
interface VocalAnalysisResult {
  transcript: string[];
  currentSentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  currentTone: string;
  isConnected: boolean;
  error: string | null;
}

function useVocalAnalysis(): VocalAnalysisResult
```

**Responsibilities**:
- Manage AssemblyAI WebSocket connection
- Handle microphone stream capture
- Process real-time transcription and sentiment data
- Maintain connection state and error handling

#### 2. `useFacialAnalysis.ts`
```typescript
interface FacialAnalysisResult {
  detectedEmotion: string;
  confidence: number;
  isAnalyzing: boolean;
  error: string | null;
}

function useFacialAnalysis(videoRef: RefObject<HTMLVideoElement>): FacialAnalysisResult
```

**Responsibilities**:
- Load and initialize face-api.js models
- Continuous facial expression detection
- Emotion classification and confidence scoring
- Performance optimization with frame rate control

### API Routes

#### 1. `/api/token.ts`
- **Purpose**: Generate LiveKit access tokens
- **Input**: `{ roomName: string, participantName: string, role: 'doctor' | 'patient' }`
- **Output**: `{ token: string, expires: number }`

#### 2. `/api/assemblyai_token.ts`
- **Purpose**: Generate temporary AssemblyAI tokens
- **Input**: None (server-side API key usage)
- **Output**: `{ token: string, expires: number }`

## Data Models

### Emotional State Model
```typescript
interface EmotionalState {
  timestamp: number;
  vocal: {
    sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    tone: string;
    confidence: number;
  };
  facial: {
    emotion: string;
    confidence: number;
  };
  transcript: string;
}
```

### Mismatch Detection Model
```typescript
interface MismatchAlert {
  id: string;
  timestamp: number;
  type: 'verbal-nonverbal' | 'tone-content' | 'facial-verbal';
  severity: 'low' | 'medium' | 'high';
  description: string;
  evidence: {
    transcript: string;
    detectedTone: string;
    detectedEmotion: string;
  };
}
```

### Dashboard State Model
```typescript
interface DashboardState {
  currentSentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  transcriptHistory: string[];
  activeAlerts: MismatchAlert[];
  emotionalTimeline: EmotionalState[];
  connectionStatus: {
    video: boolean;
    audio: boolean;
    analysis: boolean;
  };
}
```

## Error Handling

### Client-Side Error Handling

1. **Video/Audio Failures**:
   - Graceful degradation when camera/microphone access is denied
   - Fallback UI states for connection issues
   - User-friendly error messages

2. **Analysis Failures**:
   - Continue video call functionality if analysis fails
   - Display analysis unavailable status in dashboard
   - Retry mechanisms for temporary failures

3. **Network Issues**:
   - Automatic reconnection for WebSocket connections
   - Buffering strategies for intermittent connectivity
   - Offline state detection and handling

### Server-Side Error Handling

1. **Token Generation**:
   - Validate input parameters
   - Handle API rate limits
   - Secure error responses (no sensitive data exposure)

2. **External API Failures**:
   - Circuit breaker pattern for external service calls
   - Fallback responses when services are unavailable
   - Proper HTTP status codes and error messages

## Testing Strategy

### Unit Testing
- **Components**: Test rendering, props handling, and user interactions
- **Hooks**: Test state management, API calls, and error scenarios
- **Utilities**: Test helper functions and data transformations

### Integration Testing
- **Video Call Flow**: End-to-end call establishment and termination
- **Analysis Pipeline**: Test complete flow from audio/video to insights
- **Dashboard Updates**: Test real-time data flow to UI components

### Performance Testing
- **Real-time Analysis**: Measure processing latency and resource usage
- **Concurrent Users**: Test system behavior with multiple simultaneous calls
- **Memory Management**: Monitor for memory leaks in long-running sessions

### Security Testing
- **Token Validation**: Test token generation and expiration
- **Role-based Access**: Verify proper access control
- **Data Privacy**: Ensure patient data is not logged or stored inappropriately

## Performance Considerations

### Client-Side Optimization
1. **Face Analysis**: Limit processing to 10-15 FPS to balance accuracy and performance
2. **Model Loading**: Lazy load face-api.js models only when needed
3. **Memory Management**: Proper cleanup of video streams and analysis intervals
4. **Bundle Optimization**: Code splitting for analysis components

### Real-time Processing
1. **Audio Streaming**: Use efficient audio encoding for WebSocket transmission
2. **Debouncing**: Implement smart debouncing for rapid emotional state changes
3. **Caching**: Cache analysis results to avoid redundant processing
4. **Progressive Enhancement**: Core video call works without analysis features

## Security Considerations

### Data Privacy
- No persistent storage of patient audio, video, or analysis data
- All processing happens in real-time without logging
- Secure token-based authentication for all API access

### Network Security
- HTTPS enforcement for all communications
- WebSocket connections over secure protocols
- API rate limiting to prevent abuse

### Access Control
- Role-based UI rendering (doctor vs patient views)
- Server-side validation of user roles
- Secure token generation with appropriate expiration times