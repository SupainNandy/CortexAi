import {
  createConversation,
  getConversation,
  updateCoversation,
  saveMessage,
  getMessage,
  deleteConversation,
} from "../contoller/chat.controller.js";
import express from "express";

const router = express.Router();

router.post("/create-conversation", createConversation);
router.get("/get-conversation", getConversation);
router.put("/update-conversation", updateCoversation);
router.post("/save-message", saveMessage);
router.get("/get-message/:conversationId", getMessage);
router.delete("/delete-conversation/:conversationId", deleteConversation);

export default router;
