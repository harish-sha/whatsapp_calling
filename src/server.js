import http from "http";
import { Server } from "socket.io";
import app, { allowedOrigins } from "./app.js"; 
import { env } from "./config/env.js";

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

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

server.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});