// Simple test script for the LiveKit token API
const testTokenAPI = async () => {
  const baseUrl = 'http://localhost:3000';
  
  console.log('Testing LiveKit Token Generation API...\n');

  // Test valid doctor token
  console.log('1. Testing doctor token generation...');
  try {
    const response = await fetch(`${baseUrl}/api/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomName: 'test-room-1',
        participantName: 'Dr. Smith',
        role: 'doctor'
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Doctor token generated successfully');
      console.log(`   Token length: ${result.token.length}`);
      console.log(`   Expires: ${new Date(result.expires * 1000).toISOString()}`);
      console.log(`   WebSocket URL: ${result.wsUrl}`);
    } else {
      const error = await response.json();
      console.log('❌ Error:', error);
    }
  } catch (error) {
    console.log('❌ Network Error:', error.message);
  }

  console.log('\n2. Testing patient token generation...');
  try {
    const response = await fetch(`${baseUrl}/api/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomName: 'test-room-1',
        participantName: 'John Patient',
        role: 'patient'
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Patient token generated successfully');
      console.log(`   Token length: ${result.token.length}`);
      console.log(`   Expires: ${new Date(result.expires * 1000).toISOString()}`);
      console.log(`   WebSocket URL: ${result.wsUrl}`);
    } else {
      const error = await response.json();
      console.log('❌ Error:', error);
    }
  } catch (error) {
    console.log('❌ Network Error:', error.message);
  }

  // Test invalid input
  console.log('\n3. Testing invalid input (empty room name)...');
  try {
    const response = await fetch(`${baseUrl}/api/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomName: '',
        participantName: 'Test User',
        role: 'doctor'
      }),
    });

    const result = await response.json();
    if (response.ok) {
      console.log('⚠️  Unexpected success:', result);
    } else {
      console.log('✅ Expected validation error:', result.error);
    }
  } catch (error) {
    console.log('❌ Network Error:', error.message);
  }

  // Test invalid role
  console.log('\n4. Testing invalid role...');
  try {
    const response = await fetch(`${baseUrl}/api/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomName: 'test-room',
        participantName: 'Test User',
        role: 'admin'
      }),
    });

    const result = await response.json();
    if (response.ok) {
      console.log('⚠️  Unexpected success:', result);
    } else {
      console.log('✅ Expected validation error:', result.error);
    }
  } catch (error) {
    console.log('❌ Network Error:', error.message);
  }

  // Test GET method (should return 405)
  console.log('\n5. Testing unsupported GET method...');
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
    console.log('❌ Network Error:', error.message);
  }

  console.log('\nTest completed!');
};

// Run the test
testTokenAPI().catch(console.error);