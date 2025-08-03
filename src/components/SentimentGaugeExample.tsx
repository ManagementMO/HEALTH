'use client';

import { useState, useEffect } from 'react';
import { Button, Group, Stack, Container, Title } from '@mantine/core';
import { SentimentGauge } from './SentimentGauge';

export function SentimentGaugeExample() {
  const [sentiment, setSentiment] = useState<'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'>('NEUTRAL');
  const [confidence, setConfidence] = useState(0.5);
  const [isAutoDemo, setIsAutoDemo] = useState(false);

  // Auto demo that cycles through different sentiments
  useEffect(() => {
    if (!isAutoDemo) return;

    const interval = setInterval(() => {
      const sentiments: ('POSITIVE' | 'NEGATIVE' | 'NEUTRAL')[] = ['POSITIVE', 'NEGATIVE', 'NEUTRAL'];
      const randomSentiment = sentiments[Math.floor(Math.random() * sentiments.length)];
      const randomConfidence = Math.random() * 0.6 + 0.4; // 0.4 to 1.0
      
      setSentiment(randomSentiment);
      setConfidence(randomConfidence);
    }, 2000);

    return () => clearInterval(interval);
  }, [isAutoDemo]);

  return (
    <Container size="sm" py="xl">
      <Stack gap="xl" align="center">
        <Title order={2}>Sentiment Gauge Demo</Title>
        
        <SentimentGauge 
          sentiment={sentiment} 
          confidence={confidence}
        />

        <Group gap="md">
          <Button
            variant="filled"
            color="green"
            onClick={() => {
              setSentiment('POSITIVE');
              setConfidence(0.8);
              setIsAutoDemo(false);
            }}
          >
            Positive
          </Button>
          
          <Button
            variant="filled"
            color="red"
            onClick={() => {
              setSentiment('NEGATIVE');
              setConfidence(0.7);
              setIsAutoDemo(false);
            }}
          >
            Negative
          </Button>
          
          <Button
            variant="filled"
            color="gray"
            onClick={() => {
              setSentiment('NEUTRAL');
              setConfidence(0.5);
              setIsAutoDemo(false);
            }}
          >
            Neutral
          </Button>
        </Group>

        <Button
          variant="outline"
          onClick={() => setIsAutoDemo(!isAutoDemo)}
        >
          {isAutoDemo ? 'Stop Auto Demo' : 'Start Auto Demo'}
        </Button>
      </Stack>
    </Container>
  );
}