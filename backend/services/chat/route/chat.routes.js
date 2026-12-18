import {
  createConversation,
  getConversation,
  updateCoversation,
  saveMessage,
  getMessage,
} from "../contoller/chat.controller.js";
import express from "express";

const router = express.Router();

router.post("/create-conversation", createConversation);
router.get("/get-conversation", getConversation);
router.put("/update-conversation", updateCoversation);
router.post("/save-message", saveMessage);
router.get("/get-message/:conversationId", getMessage);

export default router;
