# WhatsApp Calling Backend

## Transcript support

This backend stores live call transcript chunks in memory and broadcasts them to
the active Socket.IO room.

Add a transcript chunk:

```http
POST /api/call/transcript
Content-Type: application/json
```

```json
{
  "session_id": "session_001",
  "call_id": "optional-call-id",
  "speaker": "customer",
  "text": "Hello, I need help with my order.",
  "is_final": true,
  "source": "browser-speech-recognition"
}
```

Fetch a transcript:

```http
GET /api/call/transcript?session_id=session_001
GET /api/call/transcript?call_id=<call-id>
```

Clear a transcript:

```http
DELETE /api/call/transcript
Content-Type: application/json
```

```json
{
  "session_id": "session_001"
}
```

Socket.IO events:

- Client can emit `transcript:add` with the same payload as the HTTP endpoint.
- Server emits `transcript_chunk` whenever a chunk is added.
- Server emits `transcript_completed` when a call termination webhook is received.

Meta does not generate call transcripts automatically from the Calling API. The
frontend or a media/transcription service still needs to convert audio to text
and send chunks to this backend.
