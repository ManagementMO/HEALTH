# LiveKit Token Generation API

## Overview

The LiveKit Token Generation API provides secure access tokens for video call participants in the Aura Vision application. It supports role-based permissions for doctors and patients.

## Endpoint

```
POST /api/token
```

## Request Format

```json
{
  "roomName": "string",
  "participantName": "string", 
  "role": "doctor" | "patient"
}
```

### Parameters

- **roomName** (required): The name of the room to join (1-100 characters)
- **participantName** (required): The display name of the participant (1-100 characters)
- **role** (required): The role of the participant, either "doctor" or "patient"

## Response Format

### Success Response (200)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires": 1640995200,
  "wsUrl": "wss://your-livekit-server.com"
}
```

- **token**: JWT token for LiveKit authentication
- **expires**: Unix timestamp when the token expires (1 hour from generation)
- **wsUrl**: WebSocket URL for the LiveKit server

### Error Response (400/500)

```json
{
  "error": "Error description"
}
```

## Role-Based Permissions

### Doctor Role
- ✅ Join room
- ✅ Publish audio/video
- ✅ Subscribe to other participants
- ✅ Publish data messages
- ✅ Update own metadata

### Patient Role
- ✅ Join room
- ✅ Publish audio/video
- ✅ Subscribe to other participants
- ❌ Publish data messages (restricted)
- ✅ Update own metadata

## Error Codes

- **400 Bad Request**: Invalid input parameters
- **405 Method Not Allowed**: Only POST method is supported
- **500 Internal Server Error**: Server-side error during token generation

## Environment Variables

The following environment variables must be configured:

```env
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_WS_URL=wss://your-livekit-server.com
```

## Usage Examples

### Generate Doctor Token

```javascript
const response = await fetch('/api/token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    roomName: 'consultation-room-123',
    participantName: 'Dr. Smith',
    role: 'doctor'
  }),
});

const { token, expires, wsUrl } = await response.json();
```

### Generate Patient Token

```javascript
const response = await fetch('/api/token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    roomName: 'consultation-room-123',
    participantName: 'John Doe',
    role: 'patient'
  }),
});

const { token, expires, wsUrl } = await response.json();
```

## Security Considerations

1. **Token Expiration**: Tokens expire after 1 hour for security
2. **Input Validation**: All inputs are validated and sanitized
3. **Error Handling**: Internal errors are not exposed to clients
4. **HTTPS**: Should be used in production environments
5. **Environment Variables**: API keys must be kept secure

## Testing

### Manual Testing
Visit `/test-token` in your browser to use the interactive token generation test page.

### Automated Testing
Run the test script:
```bash
node test-api.js
```

### Test Cases
1. Valid doctor token generation
2. Valid patient token generation
3. Invalid input validation (empty fields, invalid roles)
4. Method validation (GET should return 405)
5. Token inspection and permission verification

## Integration with LiveKit

Use the generated token with LiveKit client:

```javascript
import { Room } from 'livekit-client';

const room = new Room();
await room.connect(wsUrl, token);
```

## Troubleshooting

### Common Issues

1. **Missing Environment Variables**: Ensure all required environment variables are set
2. **Invalid Token**: Check that the token hasn't expired and was generated correctly
3. **Connection Issues**: Verify the WebSocket URL is accessible
4. **Permission Denied**: Ensure the role has appropriate permissions for the requested action

### Debug Information

The test page at `/test-token` provides detailed token inspection including:
- Token expiration status
- Granted permissions
- Decoded JWT payload
- Time until expiry