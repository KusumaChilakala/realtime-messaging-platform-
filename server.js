require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const authMiddleware = require("./middleware/auth");
const Message = require("./models/Message");

// Create express app
const app = express();

// Connect database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/conversations", require("./routes/conversationRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));

// Protected route
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Protected data accessed",
    user: req.user
  });
});

// Test route
app.get("/", (req, res) => {
  res.send("Messaging API Running...");
});

const PORT = process.env.PORT || 5000;

/* ================================= */
/* ===== SOCKET.IO SETUP =========== */
/* ================================= */

// Create HTTP server
const server = http.createServer(app);

// Attach socket.io
const io = new Server(server, {
  cors: { origin: "*" }
});

// Store online users
const users = {};

/* ================================= */
/* ===== SOCKET CONNECTION ========= */
/* ================================= */

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  /* ============================= */
  /* ===== JOIN / ONLINE ========= */
  /* ============================= */

  socket.on("join", (userId) => {
    users[userId] = socket.id;

    console.log("Online users:", users);

    // Broadcast online users
    io.emit("getOnlineUsers", Object.keys(users));
  });

  /* ============================= */
  /* ===== SEND MESSAGE ========== */
  /* ============================= */

  socket.on("sendMessage", async (data) => {
    try {
      const {
        senderId,
        receiverId,
        text,
        conversationId
      } = data;

      console.log("Message data:", data);

      // Save message in DB
      const newMessage = await Message.create({
        sender: senderId,
        text,
        conversationId
      });

      // Find receiver socket
      const receiverSocket = users[receiverId];

      console.log("Sending to socket:", receiverSocket);

      // Send to receiver if online
      if (receiverSocket) {
        io.to(receiverSocket).emit(
          "receiveMessage",
          newMessage
        );
      }

    } catch (error) {
      console.log("Socket message error:", error);
    }
  });

  /* ============================= */
  /* ===== TYPING INDICATOR ====== */
  /* ============================= */

socket.on("typing", ({ senderId, receiverId }) => {
  console.log("Typing event:", senderId, receiverId);

  const receiverSocket = users[receiverId];

  console.log("Receiver socket:", receiverSocket);

  if (receiverSocket) {
    io.to(receiverSocket).emit("userTyping", senderId);
  }
});

  socket.on("stopTyping", ({ senderId, receiverId }) => {
    const receiverSocket = users[receiverId];

    if (receiverSocket) {
      io.to(receiverSocket).emit(
        "userStopTyping",
        senderId
      );
    }
  });

  /* ============================= */
  /* ===== DISCONNECT ============ */
  /* ============================= */

  socket.on("disconnect", () => {
    for (let userId in users) {
      if (users[userId] === socket.id) {
        delete users[userId];
      }
    }

    console.log("User disconnected:", socket.id);

    // Broadcast updated list
    io.emit("getOnlineUsers", Object.keys(users));
  });

});

/* ================================= */
/* ===== START SERVER ============== */
/* ================================= */

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});