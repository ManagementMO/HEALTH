/**
 * Test script for LiveKit token generation
 * This file can be used to test the token generation API locally
 */

interface TokenRequest {
  roomName: string;
  participantName: string;
  role: 'doctor' | 'patient';
}

interface TokenResponse {
  token: string;
  expires: number;
  wsUrl: string;
}

export async function testTokenGeneration() {
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com' 
    : 'http://localhost:3000';

  const testCases: TokenRequest[] = [
    {
      roomName: 'test-room-1',
      participantName: 'Dr. Smith',
      role: 'doctor'
    },
    {
      roomName: 'test-room-1',
      participantName: 'John Patient',
      role: 'patient'
    },
    {
      roomName: 'consultation-room-abc',
      participantName: 'Dr. Johnson',
      role: 'doctor'
    },
    {
      roomName: 'consultation-room-abc',
      participantName: 'Jane Doe',
      role: 'patient'
    }
  ];

  console.log('Testing LiveKit token generation...\n');

  for (const testCase of testCases) {
    try {
      console.log(`Testing: ${testCase.role} "${testCase.participantName}" in room "${testCase.roomName}"`);
      
      const response = await fetch(`${baseUrl}/api/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testCase),
      });

      if (response.ok) {
        const result: TokenResponse = await response.json();
        console.log('✅ Success:', {
          tokenLength: result.token.length,
          expires: new Date(result.expires * 1000).toISOString(),
          wsUrl: result.wsUrl
        });
      } else {
        const error = await response.json();
        console.log('❌ Error:', error);
      }
    } catch (error) {
      console.log('❌ Network Error:', error);
    }
    
    console.log('---');
  }

  // Test invalid inputs
  console.log('\nTesting invalid inputs...\n');

  const invalidTestCases = [
    { roomName: '', participantName: 'Test User', role: 'doctor' },
    { roomName: 'test-room', participantName: '', role: 'patient' },
    { roomName: 'test-room', participantName: 'Test User', role: 'invalid' },
    { roomName: 'test-room', participantName: 'Test User' }, // missing role
    { participantName: 'Test User', role: 'doctor' }, // missing roomName
  ];

  for (const testCase of invalidTestCases) {
    try {
      console.log(`Testing invalid input:`, testCase);
      
      const response = await fetch(`${baseUrl}/api/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testCase),
      });

      const result = await response.json();
      if (response.ok) {
        console.log('⚠️  Unexpected success:', result);
      } else {
        console.log('✅ Expected error:', result.error);
      }
    } catch (error) {
      console.log('❌ Network Error:', error);
    }
    
    console.log('---');
  }
}

// Test GET method (should return 405)
export async function testUnsupportedMethod() {
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com' 
    : 'http://localhost:3000';

  console.log('\nTesting unsupported GET method...\n');

  try {
    const response = await fetch(`${baseUrl}/api/token`, {
      method: 'GET',
    });

    const result = await response.json();
    if (response.status === 405) {
      console.log('✅ Expected 405 error:', result.error);
    } else {
      console.log('⚠️  Unexpected response:', result);
    }
  } catch (error) {
    console.log('❌ Network Error:', error);
  }
}