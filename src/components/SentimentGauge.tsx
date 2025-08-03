'use client';

import { RingProgress, Text, Group, Stack, Badge } from '@mantine/core';
import { useEffect, useState } from 'react';

export interface SentimentGaugeProps {
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  confidence: number; // 0-1 scale
  className?: string;
}

export function SentimentGauge({ sentiment, confidence, className }: SentimentGaugeProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const [displaySentiment, setDisplaySentiment] = useState<'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'>('NEUTRAL');

  // Smooth transition for value changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayValue(confidence * 100);
      setDisplaySentiment(sentiment);
    }, 100);

    return () => clearTimeout(timer);
  }, [sentiment, confidence]);

  // Determine colors based on sentiment
  const getColors = () => {
    switch (displaySentiment) {
      case 'POSITIVE':
        return {
          primary: '#51cf66', // Green
          background: '#d3f9d8',
          text: '#2b8a3e'
        };
      case 'NEGATIVE':
        return {
          primary: '#ff6b6b', // Red
          background: '#ffe0e0',
          text: '#c92a2a'
        };
      case 'NEUTRAL':
      default:
        return {
          primary: '#868e96', // Gray
          background: '#f1f3f4',
          text: '#495057'
        };
    }
  };

  const colors = getColors();

  // Format sentiment label for display
  const getSentimentLabel = () => {
    switch (displaySentiment) {
      case 'POSITIVE':
        return 'Positive';
      case 'NEGATIVE':
        return 'Negative';
      case 'NEUTRAL':
      default:
        return 'Neutral';
    }
  };

  // Get confidence level description
  const getConfidenceLevel = () => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.5) return 'Medium';
    return 'Low';
  };

  return (
    <div className={className}>
      <Stack gap="md" align="center">
        <Text size="sm" fw={600} c="dimmed">
          Sentiment Analysis
        </Text>
        
        <RingProgress
          size={120}
          thickness={12}
          sections={[
            {
              value: displayValue,
              color: colors.primary,
            }
          ]}
          label={
            <div style={{ textAlign: 'center' }}>
              <Text size="xs" c="dimmed">
                {Math.round(displayValue)}%
              </Text>
            </div>
          }
          style={{
            transition: 'all 0.3s ease-in-out',
          }}
        />

        <Group gap="xs" justify="center">
          <Badge
            color={colors.primary}
            variant="light"
            size="sm"
            style={{
              transition: 'all 0.3s ease-in-out',
              backgroundColor: colors.background,
              color: colors.text,
            }}
          >
            {getSentimentLabel()}
          </Badge>
          
          <Badge
            color="gray"
            variant="outline"
            size="xs"
          >
            {getConfidenceLevel()} Confidence
          </Badge>
        </Group>

        <Text size="xs" c="dimmed" ta="center">
          Real-time emotional tone analysis
        </Text>
      </Stack>
    </div>
  );
}