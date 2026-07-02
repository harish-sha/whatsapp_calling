const transcripts = new Map();

const makeTranscriptKey = ({ call_id, session_id }) => {
  if (call_id) return `call:${call_id}`;
  if (session_id) return `session:${session_id}`;
  return null;
};

export const addTranscriptChunk = ({
  call_id,
  session_id,
  speaker,
  text,
  is_final,
  timestamp,
  source,
}) => {
  const key = makeTranscriptKey({ call_id, session_id });
  if (!key) {
    const error = new Error("call_id or session_id is required");
    error.statusCode = 400;
    throw error;
  }

  if (!text || typeof text !== "string") {
    const error = new Error("text is required");
    error.statusCode = 400;
    throw error;
  }

  const chunk = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    call_id: call_id || null,
    session_id: session_id || null,
    speaker: speaker || "unknown",
    text: text.trim(),
    is_final: is_final ?? true,
    timestamp: timestamp || new Date().toISOString(),
    source: source || "client",
  };

  const existing = transcripts.get(key) || [];
  existing.push(chunk);
  transcripts.set(key, existing);

  return chunk;
};

export const getTranscript = ({ call_id, session_id }) => {
  const callKey = call_id ? makeTranscriptKey({ call_id }) : null;
  const sessionKey = session_id ? makeTranscriptKey({ session_id }) : null;

  if (callKey && transcripts.has(callKey)) return transcripts.get(callKey);
  if (sessionKey && transcripts.has(sessionKey))
    return transcripts.get(sessionKey);

  return [];
};

export const clearTranscript = ({ call_id, session_id }) => {
  const keys = [
    call_id ? makeTranscriptKey({ call_id }) : null,
    session_id ? makeTranscriptKey({ session_id }) : null,
  ].filter(Boolean);

  if (!keys.length) return false;

  return keys.some((key) => transcripts.delete(key));
};
