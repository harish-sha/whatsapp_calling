import http from "http";
import { Server } from "socket.io";
import app, { allowedOrigins } from "./app.js";
import { env } from "./config/env.js";
import {
  addTranscriptChunk,
  getTranscript,
} from "./services/transcript.service.js";

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

global.io = io;

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("register", (sessionId) => {
    socket.join(sessionId);
    console.log(`Socket ${socket.id} joined session: ${sessionId}`);
  });

  socket.on("transcript:add", (payload, callback) => {
    try {
      const chunk = addTranscriptChunk(payload);
      const roomId = chunk.session_id || chunk.call_id;

      if (roomId) io.to(roomId).emit("transcript_chunk", chunk);
      if (typeof callback === "function") {
        callback({ success: true, data: chunk });
      }
    } catch (error) {
      if (typeof callback === "function") {
        callback({ success: false, error: error.message });
      }
    }
  });

  socket.on("transcript:get", (payload, callback) => {
    if (typeof callback !== "function") return;

    callback({
      success: true,
      data: getTranscript(payload || {}),
    });
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });

  socket.on("audio:chunk", async (payload) => {
    // Option A: Use Deepgram (free tier available)
    // Option B: Use OpenAI Whisper
    // Option C: Pipe to Google STT
    // For now — log it so you can confirm audio IS arriving
    console.log(
      `[AUDIO CHUNK] call_id: ${payload.call_id}, size: ${payload.audio?.length} bytes`,
    );

    // Once you integrate STT, emit back:
    // io.to(payload.session_id).emit("transcript_chunk", {
    //   speaker: "customer",
    //   text: "transcribed text here",
    // });
  });
});

server.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});