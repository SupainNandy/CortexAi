const API_PREFIX = {
  AUTH: "/api/auth",
  CHAT: "/api/chat",
  AGENT: "/api/agent",
};

export const API_ENDPOINTS = Object.freeze({
  AUTH: Object.freeze({
    ME: "/api/me",
    LOGIN: `${API_PREFIX.AUTH}/login`,
    LOGOUT: `${API_PREFIX.AUTH}/logout`,
  }),
  CHAT: Object.freeze({
    CREATE_CONVERSATION: `${API_PREFIX.CHAT}/create-conversation`,
    GET_CONVERSATIONS: `${API_PREFIX.CHAT}/get-conversation`,
    UPDATE_CONVERSATION: `${API_PREFIX.CHAT}/update-conversation`,
    DELETE_CONVERSATION: (conversationId) =>
      `${API_PREFIX.CHAT}/delete-conversation/${conversationId}`,
    SAVE_MESSAGE: `${API_PREFIX.CHAT}/save-message`,
    GET_MESSAGES: (conversationId) =>
      `${API_PREFIX.CHAT}/get-message/${conversationId}`,
  }),
  AGENT: Object.freeze({
    CHAT: `${API_PREFIX.AGENT}/chat`,
  }),
});

export default API_ENDPOINTS;
