'use client';

import { useState } from 'react';
import { Button, TextInput, Select, Container, Title, Card, Text, Code, Alert, Divider, List } from '@mantine/core';
import { formatTokenInfo, isTokenExpired, getTimeUntilExpiry } from '@/lib/jwt-decoder';

interface TokenResponse {
  token: string;
  expires: number;
  wsUrl: string;
}

export default function TestTokenPage() {
  const [roomName, setRoomName] = useState('test-room-1');
  const [participantName, setParticipantName] = useState('');
  const [role, setRole] = useState<'doctor' | 'patient'>('doctor');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TokenResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateToken = async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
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

      if (response.ok) {
        const data: TokenResponse = await response.json();
        setResult(data);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Unknown error occurred');
      }
    } catch (err) {
      setError('Network error: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="md" py="xl">
      <Title order={1} mb="xl">LiveKit Token Generation Test</Title>
      
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Title order={3} mb="md">Generate Token</Title>
        
        <TextInput
          label="Room Name"
          placeholder="Enter room name"
          value={roomName}
          onChange={(event) => setRoomName(event.currentTarget.value)}
          mb="md"
          required
        />
        
        <TextInput
          label="Participant Name"
          placeholder="Enter participant name"
          value={participantName}
          onChange={(event) => setParticipantName(event.currentTarget.value)}
          mb="md"
          required
        />
        
        <Select
          label="Role"
          placeholder="Select role"
          value={role}
          onChange={(value) => setRole(value as 'doctor' | 'patient')}
          data={[
            { value: 'doctor', label: 'Doctor' },
            { value: 'patient', label: 'Patient' },
          ]}
          mb="md"
          required
        />
        
        <Button 
          onClick={generateToken} 
          loading={loading}
          disabled={!roomName || !participantName}
          fullWidth
        >
          Generate Token
        </Button>
      </Card>

      {error && (
        <Alert color="red" title="Error" mt="md">
          {error}
        </Alert>
      )}

      {result && (
        <Card shadow="sm" padding="lg" radius="md" withBorder mt="md">
          <Title order={3} mb="md">Token Generated Successfully</Title>
          
          <Text size="sm" mb="xs"><strong>WebSocket URL:</strong></Text>
          <Code block mb="md">{result.wsUrl}</Code>
          
          <Text size="sm" mb="xs"><strong>Expires:</strong></Text>
          <Text mb="md">{new Date(result.expires * 1000).toLocaleString()}</Text>
          
          <Divider my="md" />
          
          <Title order={4} mb="md">Token Details</Title>
          {(() => {
            try {
              const tokenInfo = formatTokenInfo(result.token);
              const expired = isTokenExpired(result.token);
              const timeLeft = getTimeUntilExpiry(result.token);
              
              return (
                <>
                  <Text size="sm"><strong>Identity:</strong> {tokenInfo.identity}</Text>
                  <Text size="sm"><strong>Name:</strong> {tokenInfo.name || 'Not set'}</Text>
                  <Text size="sm"><strong>Room:</strong> {tokenInfo.room || 'Not set'}</Text>
                  <Text size="sm"><strong>Status:</strong> {expired ? '❌ Expired' : '✅ Valid'}</Text>
                  <Text size="sm" mb="md"><strong>Time Left:</strong> {timeLeft}</Text>
                  
                  <Text size="sm" mb="xs"><strong>Permissions:</strong></Text>
                  <List size="sm" mb="md">
                    {tokenInfo.permissions.map((permission, index) => (
                      <List.Item key={index}>{permission}</List.Item>
                    ))}
                  </List>
                </>
              );
            } catch (error) {
              return <Alert color="red">Error decoding token: {error instanceof Error ? error.message : 'Unknown error'}</Alert>;
            }
          })()}
          
          <Divider my="md" />
          
          <Text size="sm" mb="xs"><strong>Raw Token (JWT):</strong></Text>
          <Code block style={{ wordBreak: 'break-all', fontSize: '10px' }}>
            {result.token}
          </Code>
        </Card>
      )}

      <Card shadow="sm" padding="lg" radius="md" withBorder mt="md">
        <Title order={4} mb="md">Test Cases</Title>
        <Text size="sm" mb="xs">Try these test scenarios:</Text>
        <ul style={{ fontSize: '14px' }}>
          <li>Generate tokens for both doctor and patient roles</li>
          <li>Try empty room name (should fail)</li>
          <li>Try empty participant name (should fail)</li>
          <li>Try very long names (should fail if over 100 characters)</li>
          <li>Compare token permissions between doctor and patient roles</li>
        </ul>
      </Card>
    </Container>
  );
}