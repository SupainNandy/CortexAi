import { configureStore } from '@reduxjs/toolkit'
import userReducer from "./user.slice.js"
import conversationReducer from "./conversation.slice.js"

export const store = configureStore({
    reducer: {
        user: userReducer,
        conversation: conversationReducer,
    },
})