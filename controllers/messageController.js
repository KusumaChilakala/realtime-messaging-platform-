const Message = require("../models/Message");

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const message = await Message.create(req.body);

    res.status(201).json(message);

  } catch (error) {
    res.status(500).json(error.message);
  }
};

// Get messages by conversation
exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      conversationId: req.params.conversationId
    });

    res.json(messages);

  } catch (error) {
    res.status(500).json(error.message);
  }
};