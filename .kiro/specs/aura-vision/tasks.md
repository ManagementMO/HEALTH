# Implementation Plan

- [x] 1. Set up project structure and dependencies

  - Initialize Next.js project with TypeScript and App Router
  - Install and configure Mantine UI with MantineProvider in root layout
  - Install LiveKit, AssemblyAI, and face-api.js dependencies
  - Create directory structure for components, hooks, and lib folders
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 2. Implement LiveKit token generation API

  - Create `/api/token.ts` serverless function for LiveKit token generation
  - Implement secure token creation with room name and participant validation
  - Add proper error handling and input validation
  - Test token generation with different user roles (doctor/patient)
  - _Requirements: 6.1, 6.2, 6.3, 8.1, 8.2_

- [x] 3. Create basic video call interface

  - Implement `/call/[roomName]/page.tsx` with LiveKit room connection
  - Add LiveKitRoom, GridLayout, and ParticipantTile components
  - Implement role detection from URL parameters (?role=doctor/patient)
  - Create basic two-participant video interface with audio/video controls
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 8.1, 8.2_

-

- [x] 4. Implement AssemblyAI token generation API

  - Create `/api/assemblyai_token.ts` serverless function
  - Generate temporary tokens for AssemblyAI WebSocket connections
  - Add proper error handling and security measures
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 5. Create vocal analysis hook


  - Implement `useVocalAnalysis.ts` custom hook

  - Add microphone stream capture using getUserMedia
  - Establish WebSocket connection to AssemblyAI real-time endpoint
  - Process incoming messages for transcript, sentiment, and tone data
  - Implement connection state management and error handling
  - _Requirements: 2.1, 2.2, 2.3, 7.2, 7.4_

- [x] 6. Create facial analysis hook




  - Implement `useFacialAnalysis.ts` custom hook
  - Add face-api.js model loading functionality (tinyFaceDetector, faceExpressionNet)
  - Implement continuous facial expression detection with video ref
  - Extract primary emotions from detection results
  - Add performance optimization with frame rate control (10-15 FPS)
  - _Requirements: 2.4, 2.5, 7.1, 7.3_

- [x] 7. Build sentiment gauge component






  - Create `SentimentGauge.tsx` component using Mantine RingProgress
  - Implement dynamic color changes based on sentiment (green/red/gray)
  - Add smooth transitions and visual feedback for sentiment changes
  - Include confidence indicators and current sentiment labels
  - _Requirements: 3.2_

- [ ] 8. Build live transcript component







  - Create `LiveTranscript.tsx` component with Mantine ScrollArea
  - Implement scrollable transcript display with auto-scroll to latest
  - Add timestamp formatting and speaker identification
  - Include transcript history management and display optimization
  - _Requirements: 3.3_

- [ ] 9. Build emotional alert component

  - Create `EmotionalAlert.tsx` component using Mantine Notification system
  - Implement discreet alert display for emotional spikes
  - Add different alert types (emotional spike, mismatch detection)
  - Include alert dismissal and auto-hide functionality
  - _Requirements: 3.4, 4.3_

- [ ] 10. Create doctor dashboard component

  - Implement `DoctorDashboard.tsx` as main orchestration component
  - Integrate SentimentGauge, LiveTranscript, and EmotionalAlert components
  - Add sidebar layout that doesn't obstruct patient video
  - Implement real-time data flow from analysis hooks to dashboard components
  - _Requirements: 3.1, 3.5_

- [ ] 11. Implement mismatch detection logic

  - Add verbal/non-verbal mismatch detection in main call page
  - Implement logic to detect positive words ("fine", "good") with negative tone/emotion
  - Create alert triggering system for detected mismatches
  - Add contextual information and severity assessment for alerts
  - _Requirements: 4.1, 4.2, 4.4_

- [ ] 12. Integrate analysis hooks with video call interface

  - Connect useFacialAnalysis hook to patient video element ref
  - Connect useVocalAnalysis hook to patient audio stream
  - Implement real-time data passing to DoctorDashboard component
  - Add proper cleanup and resource management for analysis processes
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 7.3_

- [ ] 13. Implement role-based UI rendering

  - Add conditional rendering of DoctorDashboard based on user role
  - Ensure patient view shows only basic video call interface
  - Implement proper access control for dashboard features
  - Add role validation and unauthorized access prevention
  - _Requirements: 5.1, 5.2, 8.1, 8.2, 8.3, 8.4_

- [ ] 14. Add error handling and fallback states

  - Implement graceful degradation when camera/microphone access denied
  - Add fallback UI states for analysis failures
  - Create user-friendly error messages for technical issues
  - Implement retry mechanisms for temporary connection failures
  - _Requirements: 5.4, 7.4_

- [ ] 15. Optimize performance and add monitoring

  - Implement memory management for video streams and analysis intervals
  - Add performance monitoring for real-time analysis processes
  - Optimize bundle size with code splitting for analysis components
  - Add connection status indicators and health checks
  - _Requirements: 7.1, 7.2, 7.3, 7.5_

- [ ] 16. Create landing page and navigation

  - Implement `/page.tsx` as landing page to start calls
  - Add room creation and joining functionality
  - Create simple navigation and call setup interface
  - Add role selection (doctor/patient) before joining calls
  - _Requirements: 1.1, 8.1, 8.2_

- [ ] 17. Add comprehensive error boundaries and logging

  - Implement React error boundaries for component failure isolation
  - Add client-side error logging without exposing sensitive data
  - Create proper error recovery mechanisms for analysis failures
  - Implement graceful handling of network connectivity issues
  - _Requirements: 5.4, 7.4, 7.5_

- [ ] 18. Implement security measures and data privacy
  - Add HTTPS enforcement and secure WebSocket connections
  - Implement proper token validation and expiration handling
  - Ensure no persistent storage of patient audio/video data
  - Add API rate limiting and abuse prevention measures
  - _Requirements: 6.1, 6.2, 6.3, 6.4_
