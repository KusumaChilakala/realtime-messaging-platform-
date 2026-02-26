const router = require("express").Router();

const {
  sendMessage,
  getMessages
} = require("../controllers/messageController");

// Send message
router.post("/", sendMessage);

// Get messages
router.get("/:conversationId", getMessages);

module.exports = router;