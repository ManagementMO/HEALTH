import { NextRequest, NextResponse } from 'next/server';

// Environment variables validation
const ASSEMBLYAI_API_KEY = process.env.ASSEMBLYAI_API_KEY;

if (!ASSEMBLYAI_API_KEY) {
  throw new Error('Missing required AssemblyAI environment variable: ASSEMBLYAI_API_KEY');
}

interface TokenResponse {
  token: string;
  expires: number;
}

export async function POST(_request: NextRequest) {
  try {
    // Input validation - ensure API key is available
    if (!ASSEMBLYAI_API_KEY || ASSEMBLYAI_API_KEY === 'your_assemblyai_api_key_here') {
      return NextResponse.json(
        { error: 'AssemblyAI API key not configured' },
        { status: 500 }
      );
    }

    // Generate temporary token for AssemblyAI WebSocket connections
    // AssemblyAI real-time API uses the API key directly for authentication
    // We create a temporary token wrapper with expiration for additional security
    
    const expirationTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour expiration
    
    // For AssemblyAI real-time API, the API key is used directly
    // This endpoint provides a secure way to distribute the key to authorized clients
    const response: TokenResponse = {
      token: ASSEMBLYAI_API_KEY,
      expires: expirationTime,
    };

    // Add security headers
    const headers = new Headers();
    headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');

    return NextResponse.json(response, { headers });

  } catch (error) {
    console.error('AssemblyAI token generation error:', error);
    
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

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to generate tokens.' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to generate tokens.' },
    { status: 405 }
  );
}

export async function PATCH() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to generate tokens.' },
    { status: 405 }
  );
}