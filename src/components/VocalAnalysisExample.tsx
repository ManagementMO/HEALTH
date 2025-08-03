'use client';

import { useVocalAnalysis } from '@/hooks/useVocalAnalysis';
import { Badge, Text, Stack, Alert, ScrollArea } from '@mantine/core';

export function VocalAnalysisExample() {
  const { transcript, currentSentiment, currentTone, isConnected, error } = useVocalAnalysis();

  return (
    <Stack gap="md" p="md">
      <div>
        <Text size="lg" fw={500} mb="xs">Vocal Analysis Status</Text>
        <Badge color={isConnected ? 'green' : 'red'} variant="filled">
          {isConnected ? 'Connected' : 'Disconnected'}
        </Badge>
      </div>

      {error && (
        <Alert color="red" title="Error">
          {error}
        </Alert>
      )}

      <div>
        <Text size="md" fw={500} mb="xs">Current Sentiment</Text>
        <Badge 
          color={
            currentSentiment === 'POSITIVE' ? 'green' : 
            currentSentiment === 'NEGATIVE' ? 'red' : 'gray'
          }
          variant="filled"
        >
          {currentSentiment}
        </Badge>
      </div>

      <div>
        <Text size="md" fw={500} mb="xs">Current Tone</Text>
        <Badge color="blue" variant="outline">
          {currentTone}
        </Badge>
      </div>

      <div>
        <Text size="md" fw={500} mb="xs">Live Transcript</Text>
        <ScrollArea h={200} style={{ border: '1px solid #e0e0e0', borderRadius: '4px' }}>
          <div style={{ padding: '8px' }}>
            {transcript.length === 0 ? (
              <Text c="dimmed" fs="italic">No transcript available yet...</Text>
            ) : (
              transcript.map((text, index) => (
                <Text key={index} size="sm" mb="xs">
                  {text}
                </Text>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </Stack>
  );
}