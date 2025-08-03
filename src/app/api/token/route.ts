import { NextRequest, NextResponse } from 'next/server';
import { AccessToken } from 'livekit-server-sdk';

// Environment variables validation
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_WS_URL = process.env.LIVEKIT_WS_URL;

if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_WS_URL) {
  throw new Error('Missing required LiveKit environment variables');
}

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

export async function POST(request: NextRequest) {
  try {
    const body: TokenRequest = await request.json();
    
    // Input validation
    if (!body.roomName || typeof body.roomName !== 'string') {
      return NextResponse.json(
        { error: 'Room name is required and must be a string' },
        { status: 400 }
      );
    }
    
    if (!body.participantName || typeof body.participantName !== 'string') {
      return NextResponse.json(
        { error: 'Participant name is required and must be a string' },
        { status: 400 }
      );
    }
    
    if (!body.role || !['doctor', 'patient'].includes(body.role)) {
      return NextResponse.json(
        { error: 'Role must be either "doctor" or "patient"' },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const roomName = body.roomName.trim();
    const participantName = body.participantName.trim();
    const role = body.role;

    // Additional validation
    if (roomName.length === 0 || roomName.length > 100) {
      return NextResponse.json(
        { error: 'Room name must be between 1 and 100 characters' },
        { status: 400 }
      );
    }

    if (participantName.length === 0 || participantName.length > 100) {
      return NextResponse.json(
        { error: 'Participant name must be between 1 and 100 characters' },
        { status: 400 }
      );
    }

    // Create access token
    const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: participantName,
      name: participantName,
    });

    // Set token expiration (1 hour)
    const expirationTime = Math.floor(Date.now() / 1000) + 3600;
    token.ttl = 3600;

    // Grant permissions based on role
    if (role === 'doctor') {
      // Doctors get full permissions
      token.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
        canUpdateOwnMetadata: true,
      });
    } else {
      // Patients get basic permissions
      token.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true,
        canPublishData: false, // Patients cannot publish data messages
        canUpdateOwnMetadata: true,
      });
    }

    const jwt = await token.toJwt();

    const response: TokenResponse = {
      token: jwt,
      expires: expirationTime,
      wsUrl: LIVEKIT_WS_URL!,
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Token generation error:', error);
    
    // Don't expose internal errors to clients
    return NextResponse.json(
      { error: 'Internal server error during token generation' },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to generate tokens.' },
    { status: 405 }
  );
}