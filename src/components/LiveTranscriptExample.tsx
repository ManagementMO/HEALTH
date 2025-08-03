'use client';

import { useState, useEffect } from 'react';
import { Button, Stack, Group, Text } from '@mantine/core';
import { LiveTranscript } from './LiveTranscript';

// Sample transcript data for demonstration
const sampleTranscripts = [
  "Hello, how are you feeling today?",
  "I'm doing okay, I guess.",
  "Can you tell me more about what's been bothering you?",
  "Well, I've been having trouble sleeping lately.",
  "I see. How long has this been going on?",
  "About two weeks now. I just can't seem to turn my mind off at night.",
  "That sounds really difficult. Have you noticed any patterns?",
  "It usually gets worse when I'm stressed about work.",
  "I understand. Let's talk about some strategies that might help.",
  "That would be great, thank you."
];

export function LiveTranscriptExample() {
  const [transcript, setTranscript] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Simulate real-time transcript updates
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isSimulating && currentIndex < sampleTranscripts.length) {
      interval = setTimeout(() => {
        setTranscript(prev => [...prev, sampleTranscripts[currentIndex]]);
        setCurrentIndex(prev => prev + 1);
      }, 2000); // Add new transcript every 2 seconds
    } else if (currentIndex >= sampleTranscripts.length) {
      setIsSimulating(false);
    }

    return () => {
      if (interval) {
        clearTimeout(interval);
      }
    };
  }, [isSimulating, currentIndex]);

  const startSimulation = () => {
    setTranscript([]);
    setCurrentIndex(0);
    setIsSimulating(true);
  };

  const stopSimulation = () => {
    setIsSimulating(false);
  };

  const clearTranscript = () => {
    setTranscript([]);
    setCurrentIndex(0);
    setIsSimulating(false);
  };

  return (
    <Stack gap="md" style={{ maxWidth: 600, margin: '0 auto', padding: '20px' }}>
      <Text size="lg" fw={600}>
        Live Transcript Component Demo
      </Text>
      
      <Text size="sm" c="dimmed">
        This demonstrates the LiveTranscript component with simulated real-time transcript data.
        The component features auto-scrolling, timestamps, speaker identification, and responsive design.
      </Text>

      <Group>
        <Button 
          onClick={startSimulation} 
          disabled={isSimulating}
          color="green"
          size="sm"
        >
          Start Simulation
        </Button>
        
        <Button 
          onClick={stopSimulation} 
          disabled={!isSimulating}
          color="orange"
          size="sm"
        >
          Stop Simulation
        </Button>
        
        <Button 
          onClick={clearTranscript}
          color="red"
          variant="outline"
          size="sm"
        >
          Clear Transcript
        </Button>
      </Group>

      <LiveTranscript 
        transcript={transcript}
        maxHeight={400}
        showTimestamps={true}
        showSpeakerLabels={true}
      />

      <Group justify="space-between">
        <Text size="xs" c="dimmed">
          Status: {isSimulating ? 'Simulating...' : 'Stopped'}
        </Text>
        <Text size="xs" c="dimmed">
          Progress: {currentIndex}/{sampleTranscripts.length}
        </Text>
      </Group>
    </Stack>
  );
}