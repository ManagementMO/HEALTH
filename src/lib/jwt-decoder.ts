/**
 * Utility functions for decoding and inspecting JWT tokens
 * Used for testing and debugging LiveKit tokens
 */

interface JWTHeader {
  alg: string;
  typ: string;
}

interface LiveKitTokenPayload {
  iss: string;
  sub: string;
  iat: number;
  exp: number;
  name?: string;
  video?: {
    roomJoin?: boolean;
    room?: string;
    canPublish?: boolean;
    canSubscribe?: boolean;
    canPublishData?: boolean;
    canUpdateOwnMetadata?: boolean;
  };
}

/**
 * Decode a JWT token without verification (for testing purposes only)
 */
export function decodeJWT(token: string): {
  header: JWTHeader;
  payload: LiveKitTokenPayload;
  signature: string;
} {
  const parts = token.split('.');
  
  if (parts.length !== 3) {
    throw new Error('Invalid JWT format');
  }

  const [headerB64, payloadB64, signature] = parts;

  // Decode base64url
  const header = JSON.parse(atob(headerB64.replace(/-/g, '+').replace(/_/g, '/')));
  const payload = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/')));

  return {
    header,
    payload,
    signature,
  };
}

/**
 * Extract and format token information for display
 */
export function formatTokenInfo(token: string): {
  identity: string;
  name?: string;
  room?: string;
  permissions: string[];
  expiresAt: string;
  issuedAt: string;
  timeToLive: string;
} {
  const decoded = decodeJWT(token);
  const { payload } = decoded;

  const permissions: string[] = [];
  if (payload.video) {
    if (payload.video.roomJoin) permissions.push('Join Room');
    if (payload.video.canPublish) permissions.push('Publish Audio/Video');
    if (payload.video.canSubscribe) permissions.push('Subscribe to Others');
    if (payload.video.canPublishData) permissions.push('Publish Data Messages');
    if (payload.video.canUpdateOwnMetadata) permissions.push('Update Own Metadata');
  }

  const issuedAt = new Date(payload.iat * 1000);
  const expiresAt = new Date(payload.exp * 1000);
  const ttl = Math.round((payload.exp - payload.iat) / 60); // minutes

  return {
    identity: payload.sub,
    name: payload.name,
    room: payload.video?.room,
    permissions,
    expiresAt: expiresAt.toLocaleString(),
    issuedAt: issuedAt.toLocaleString(),
    timeToLive: `${ttl} minutes`,
  };
}

/**
 * Validate token expiration
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = decodeJWT(token);
    const now = Math.floor(Date.now() / 1000);
    return decoded.payload.exp < now;
  } catch {
    return true; // Consider invalid tokens as expired
  }
}

/**
 * Get time until token expires
 */
export function getTimeUntilExpiry(token: string): string {
  try {
    const decoded = decodeJWT(token);
    const now = Math.floor(Date.now() / 1000);
    const secondsLeft = decoded.payload.exp - now;
    
    if (secondsLeft <= 0) {
      return 'Expired';
    }
    
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  } catch {
    return 'Invalid token';
  }
}