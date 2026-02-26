const router = require("express").Router();

const {
  createConversation
} = require("../controllers/conversationController");

// Test route
router.get("/test", (req, res) => {
  res.send("Conversation route working");
});

// Create conversation
router.post("/", createConversation);

module.exports = router;