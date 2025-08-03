'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Container, 
  Title, 
  Text, 
  TextInput, 
  Button, 
  Paper, 
  Stack,
  SegmentedControl,
  Center
} from '@mantine/core';

export default function Home() {
  const router = useRouter();
  const [roomName, setRoomName] = useState('');
  const [participantName, setParticipantName] = useState('');
  const [role, setRole] = useState<'doctor' | 'patient'>('doctor');
  const [loading, setLoading] = useState(false);

  const handleJoinCall = () => {
    if (!roomName.trim() || !participantName.trim()) {
      return;
    }

    setLoading(true);
    
    // Navigate to the call page with role and name parameters
    const params = new URLSearchParams({
      role,
      name: participantName.trim()
    });
    
    router.push(`/call/${encodeURIComponent(roomName.trim())}?${params.toString()}`);
  };

  return (
    <Container size="sm" py="xl">
      <Center>
        <Paper shadow="md" p="xl" radius="md" style={{ width: '100%', maxWidth: 500 }}>
          <Stack gap="lg">
            <div style={{ textAlign: 'center' }}>
              <Title order={1} mb="xs">Aura Vision</Title>
              <Text c="dimmed">
                AI-powered emotional analysis for healthcare video consultations
              </Text>
            </div>

            <Stack gap="md">
              <TextInput
                label="Room Name"
                placeholder="Enter room name"
                value={roomName}
                onChange={(event) => setRoomName(event.currentTarget.value)}
                required
              />

              <TextInput
                label="Your Name"
                placeholder="Enter your name"
                value={participantName}
                onChange={(event) => setParticipantName(event.currentTarget.value)}
                required
              />

              <div>
                <Text size="sm" fw={500} mb="xs">Role</Text>
                <SegmentedControl
                  value={role}
                  onChange={(value) => setRole(value as 'doctor' | 'patient')}
                  data={[
                    { label: 'Doctor', value: 'doctor' },
                    { label: 'Patient', value: 'patient' }
                  ]}
                  fullWidth
                />
              </div>

              <Button
                onClick={handleJoinCall}
                disabled={!roomName.trim() || !participantName.trim() || loading}
                loading={loading}
                size="lg"
                fullWidth
              >
                Join Call
              </Button>
            </Stack>

            <Text size="xs" c="dimmed" style={{ textAlign: 'center' }}>
              {role === 'doctor' 
                ? 'As a doctor, you will see the emotional analysis dashboard during the call.'
                : 'As a patient, you will see a simple video call interface.'
              }
            </Text>
          </Stack>
        </Paper>
      </Center>
    </Container>
  );
}
