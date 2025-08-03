'use client';

import { ScrollArea, Text, Stack, Group, Badge, Paper, Divider } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

export interface TranscriptEntry {
  id: string;
  text: string;
  timestamp: Date;
  speaker?: 'doctor' | 'patient' | 'unknown';
}

export interface LiveTranscriptProps {
  transcript: string[];
  className?: string;
  maxHeight?: number;
  showTimestamps?: boolean;
  showSpeakerLabels?: boolean;
}

export function LiveTranscript({ 
  transcript, 
  className,
  maxHeight = 300,
  showTimestamps = true,
  showSpeakerLabels = true
}: LiveTranscriptProps) {
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  // Convert transcript array to structured entries with timestamps
  useEffect(() => {
    const newEntries: TranscriptEntry[] = transcript.map((text, index) => ({
      id: `transcript-${index}-${Date.now()}`,
      text: text.trim(),
      timestamp: new Date(),
      speaker: 'patient' // Default to patient for now, can be enhanced later
    }));

    setTranscriptEntries(newEntries);
  }, [transcript]);

  // Auto-scroll to latest transcript entry
  useEffect(() => {
    if (viewportRef.current && transcriptEntries.length > 0) {
      // Small delay to ensure DOM is updated
      setTimeout(() => {
        viewportRef.current?.scrollTo({
          top: viewportRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }, [transcriptEntries]);

  // Format timestamp for display
  const formatTimestamp = (timestamp: Date): string => {
    return timestamp.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Get speaker badge color
  const getSpeakerBadgeColor = (speaker: string): string => {
    switch (speaker) {
      case 'doctor':
        return 'blue';
      case 'patient':
        return 'green';
      default:
        return 'gray';
    }
  };

  // Get speaker display name
  const getSpeakerDisplayName = (speaker: string): string => {
    switch (speaker) {
      case 'doctor':
        return 'Doctor';
      case 'patient':
        return 'Patient';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className={className}>
      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <Text size="sm" fw={600} c="dimmed">
            Live Transcript
          </Text>
          <Badge 
            color={transcriptEntries.length > 0 ? 'green' : 'gray'} 
            variant="dot" 
            size="sm"
          >
            {transcriptEntries.length > 0 ? 'Active' : 'Waiting'}
          </Badge>
        </Group>

        <Paper 
          withBorder 
          p="sm" 
          style={{ 
            backgroundColor: '#fafafa',
            minHeight: maxHeight,
            maxHeight: maxHeight
          }}
        >
          <ScrollArea 
            h={maxHeight - 20}
            viewportRef={viewportRef}
            ref={scrollAreaRef}
            scrollbarSize={6}
            scrollHideDelay={1500}
          >
            {transcriptEntries.length === 0 ? (
              <Stack align="center" justify="center" h="100%" gap="xs">
                <Text size="sm" c="dimmed" ta="center">
                  Waiting for speech...
                </Text>
                <Text size="xs" c="dimmed" ta="center">
                  Transcript will appear here in real-time
                </Text>
              </Stack>
            ) : (
              <Stack gap="xs">
                {transcriptEntries.map((entry, index) => (
                  <div key={entry.id}>
                    <Group gap="xs" align="flex-start" wrap="nowrap">
                      {showTimestamps && (
                        <Text 
                          size="xs" 
                          c="dimmed" 
                          style={{ 
                            minWidth: '60px',
                            fontFamily: 'monospace',
                            marginTop: '2px'
                          }}
                        >
                          {formatTimestamp(entry.timestamp)}
                        </Text>
                      )}
                      
                      {showSpeakerLabels && (
                        <Badge
                          color={getSpeakerBadgeColor(entry.speaker || 'unknown')}
                          variant="light"
                          size="xs"
                          style={{ 
                            minWidth: '60px',
                            marginTop: '1px'
                          }}
                        >
                          {getSpeakerDisplayName(entry.speaker || 'unknown')}
                        </Badge>
                      )}
                      
                      <Text 
                        size="sm" 
                        style={{ 
                          flex: 1,
                          lineHeight: 1.4,
                          wordBreak: 'break-word'
                        }}
                      >
                        {entry.text}
                      </Text>
                    </Group>
                    
                    {index < transcriptEntries.length - 1 && (
                      <Divider 
                        size="xs" 
                        color="gray.2" 
                        style={{ margin: '8px 0' }} 
                      />
                    )}
                  </div>
                ))}
              </Stack>
            )}
          </ScrollArea>
        </Paper>

        <Group justify="space-between" align="center">
          <Text size="xs" c="dimmed">
            {transcriptEntries.length} message{transcriptEntries.length !== 1 ? 's' : ''}
          </Text>
          <Text size="xs" c="dimmed">
            Auto-scroll enabled
          </Text>
        </Group>
      </Stack>
    </div>
  );
}