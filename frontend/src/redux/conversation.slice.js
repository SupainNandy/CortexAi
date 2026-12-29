import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/axios";
import { API_ENDPOINTS } from "../config/apiEndpoints";

// Fetch all conversations for the logged-in user
export const fetchConversations = createAsyncThunk(
  "conversation/fetchConversations",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get(API_ENDPOINTS.CHAT.GET_CONVERSATIONS);
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to load conversations"
      );
    }
  }
);

// Create a new conversation
export const createConversation = createAsyncThunk(
  "conversation/createConversation",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.post(API_ENDPOINTS.CHAT.CREATE_CONVERSATION);
      return data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to create conversation"
      );
    }
  }
);

// Fetch messages for a specific conversationId
export const fetchMessages = createAsyncThunk(
  "conversation/fetchMessages",
  async (conversationId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(
        API_ENDPOINTS.CHAT.GET_MESSAGES(conversationId)
      );
      return Array.isArray(data) ? [...data].reverse() : [];
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to load messages"
      );
    }
  }
);

// Delete a conversation and its messages
export const deleteConversation = createAsyncThunk(
  "conversation/deleteConversation",
  async (conversationId, { rejectWithValue }) => {
    try {
      await api.delete(API_ENDPOINTS.CHAT.DELETE_CONVERSATION(conversationId));
      return conversationId;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to delete conversation"
      );
    }
  }
);

// Send a prompt to the agent (auto-creates a conversation if needed)
export const sendAgentMessage = createAsyncThunk(
  "conversation/sendAgentMessage",
  async ({ prompt, conversationId, agent = "auto" }, { dispatch, getState, rejectWithValue }) => {
    try {
      let targetId = conversationId;

      if (!targetId) {
        const created = await dispatch(createConversation()).unwrap();
        targetId = created._id;
      }

      const state = getState().conversation;
      const isFirstMessage = state.messages.length === 0;

      // Optimistically show user message
      dispatch(
        addMessage({
          _id: `temp-${Date.now()}`,
          conversationId: targetId,
          role: "user",
          content: prompt,
        })
      );

      if (isFirstMessage) {
        const shortTitle =
          prompt.slice(0, 32) + (prompt.length > 32 ? "..." : "");
        dispatch(
          updateConversationTitle({
            conversationId: targetId,
            title: shortTitle,
          })
        );
        api
          .put(API_ENDPOINTS.CHAT.UPDATE_CONVERSATION, {
            conversationId: targetId,
            title: shortTitle,
          })
          .catch(() => {});
      }

      const { data: aiReply } = await api.post(API_ENDPOINTS.AGENT.CHAT, {
        prompt,
        conversationId: targetId,
        agent,
      });

      return {
        _id: `ai-${Date.now()}`,
        conversationId: targetId,
        role: "assistant",
        content:
          typeof aiReply === "string"
            ? aiReply
            : aiReply?.aiResponse || JSON.stringify(aiReply),
        agent: typeof aiReply === "object" ? aiReply?.agent : undefined,
        model: typeof aiReply === "object" ? aiReply?.model : undefined,
      };
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to send message"
      );
    }
  }
);

const conversationSlice = createSlice({
  name: "conversation",
  initialState: {
    conversations: [],
    activeConversationId: null,
    messages: [],
    loadingConversations: false,
    loadingMessages: false,
    sending: false,
    error: null,
  },
  reducers: {
    setActiveConversationId: (state, action) => {
      state.activeConversationId = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    updateConversationTitle: (state, action) => {
      const { conversationId, title } = action.payload;
      const conv = state.conversations.find((c) => c._id === conversationId);
      if (conv) {
        conv.title = title;
      }
    },
    removeConversation: (state, action) => {
      const id = action.payload;
      state.conversations = state.conversations.filter((c) => c._id !== id);
      if (state.activeConversationId === id) {
        state.activeConversationId = state.conversations[0]?._id || null;
        state.messages = [];
      }
    },
    resetConversations: (state) => {
      state.conversations = [];
      state.activeConversationId = null;
      state.messages = [];
      state.loadingConversations = false;
      state.loadingMessages = false;
      state.sending = false;
      state.error = null;
    },
    setConvError: (state, action) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchConversations
      .addCase(fetchConversations.pending, (state) => {
        state.loadingConversations = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.loadingConversations = false;
        state.conversations = action.payload;
        if (action.payload.length > 0 && !state.activeConversationId) {
          state.activeConversationId = action.payload[0]._id;
        }
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.loadingConversations = false;
        state.error = action.payload;
      })
      // createConversation
      .addCase(createConversation.pending, (state) => {
        state.error = null;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.conversations.unshift(action.payload);
        state.activeConversationId = action.payload._id;
        state.messages = [];
      })
      .addCase(createConversation.rejected, (state, action) => {
        state.error = action.payload;
      })
      // fetchMessages
      .addCase(fetchMessages.pending, (state) => {
        state.loadingMessages = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loadingMessages = false;
        state.messages = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loadingMessages = false;
        state.error = action.payload;
      })
      // sendAgentMessage
      .addCase(sendAgentMessage.pending, (state) => {
        state.sending = true;
        state.error = null;
      })
      .addCase(sendAgentMessage.fulfilled, (state, action) => {
        state.sending = false;
        state.messages.push(action.payload);
      })
      .addCase(sendAgentMessage.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload;
      })
      // deleteConversation
      .addCase(deleteConversation.fulfilled, (state, action) => {
        const id = action.payload;
        state.conversations = state.conversations.filter((c) => c._id !== id);
        if (state.activeConversationId === id) {
          state.activeConversationId = state.conversations[0]?._id || null;
          state.messages = [];
        }
      })
      .addCase(deleteConversation.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  setActiveConversationId,
  addMessage,
  updateConversationTitle,
  removeConversation,
  resetConversations,
  setConvError,
} = conversationSlice.actions;

export default conversationSlice.reducer;
