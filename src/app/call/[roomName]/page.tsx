'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { 
  LiveKitRoom, 
  GridLayout, 
  ParticipantTile,
  RoomAudioRenderer,
  ControlBar,
  useTracks
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import { Container, Title, Alert, Loader, Center, Text } from '@mantine/core';


interface TokenResponse {
  token: string;
  expires: number;
  wsUrl: string;
}

export default function CallPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  
  const roomName = params.roomName as string;
  const role = searchParams.get('role') as 'doctor' | 'patient' | null;
  const participantName = searchParams.get('name') || `${role || 'user'}-${Date.now()}`;
  
  const [token, setToken] = useState<string>('');
  const [wsUrl, setWsUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const generateToken = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomName,
          participantName,
          role,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate token');
      }

      const data: TokenResponse = await response.json();
      setToken(data.token);
      setWsUrl(data.wsUrl);
    } catch (err) {
      console.error('Token generation failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate access token');
    } finally {
      setLoading(false);
    }
  }, [roomName, participantName, role]);

  // Validate role parameter
  useEffect(() => {
    if (!role || !['doctor', 'patient'].includes(role)) {
      setError('Invalid or missing role parameter. Please specify ?role=doctor or ?role=patient');
      setLoading(false);
      return;
    }

    if (!roomName) {
      setError('Room name is required');
      setLoading(false);
      return;
    }

    // Generate token
    generateToken();
  }, [roomName, role, participantName, generateToken]);

  if (loading) {
    return (
      <Container size="md" py="xl">
        <Center>
          <div style={{ textAlign: 'center' }}>
            <Loader size="lg" />
            <Text mt="md">Connecting to call...</Text>
          </div>
        </Center>
      </Container>
    );
  }

  if (error) {
    return (
      <Container size="md" py="xl">
        <Alert color="red" title="Connection Error">
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid style={{ height: '100vh', padding: 0 }}>
      <LiveKitRoom
        video={true}
        audio={true}
        token={token}
        serverUrl={wsUrl}
        data-lk-theme="default"
        style={{ height: '100vh' }}
        onDisconnected={() => {
          // Handle disconnection
          console.log('Disconnected from room');
        }}
        onError={(error) => {
          console.error('Room error:', error);
          setError('Connection error occurred');
        }}
      >
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderBottom: '1px solid #dee2e6',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <Title order={3}>
              {role === 'doctor' ? 'Doctor View' : 'Patient View'} - Room: {roomName}
            </Title>
            <Text size="sm" c="dimmed">
              Connected as: {participantName}
            </Text>
          </div>

          {/* Video Grid */}
          <div style={{ flex: 1, position: 'relative' }}>
            <VideoGrid />
          </div>

          {/* Controls */}
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderTop: '1px solid #dee2e6' 
          }}>
            <ControlBar />
          </div>
        </div>

        {/* Audio renderer for remote participants */}
        <RoomAudioRenderer />
      </LiveKitRoom>
    </Container>
  );
}

// Custom video grid component
function VideoGrid() {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  return (
    <GridLayout tracks={tracks} style={{ height: '100%' }}>
      <ParticipantTile />
    </GridLayout>
  );
}