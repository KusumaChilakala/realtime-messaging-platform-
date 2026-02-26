const Conversation = require("../models/Conversation");

// Create conversation
exports.createConversation = async (req, res) => {
  try {
    const newConversation =
      await Conversation.create(req.body);

    res.status(201).json(newConversation);

  } catch (error) {
    res.status(500).json(error.message);
  }
};