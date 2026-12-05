package com.aniket.ai.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.UUID

@Entity(tableName = "conversations")
data class Conversation(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val title: String = "New Chat",
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis(),
    val lastMessage: String = ""
)

@Entity(tableName = "messages")
data class Message(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val conversationId: String,
    val content: String,
    val role: MessageRole,
    val timestamp: Long = System.currentTimeMillis(),
    val imageUri: String? = null,
    val isLoading: Boolean = false,
    val isError: Boolean = false
)

enum class MessageRole {
    USER, ASSISTANT, SYSTEM
}

data class ChatMessage(
    val id: String = UUID.randomUUID().toString(),
    val content: String,
    val role: MessageRole,
    val timestamp: Long = System.currentTimeMillis(),
    val imageUri: String? = null,
    val isLoading: Boolean = false,
    val isError: Boolean = false
)

// Network models
data class ChatRequest(
    val messages: List<ApiMessage>,
    val model: String = "gemini-pro",
    val stream: Boolean = false,
    val imageBase64: String? = null,
    val imageMimeType: String? = null
)

data class ApiMessage(
    val role: String,
    val content: String
)

data class ChatResponse(
    val id: String,
    val choices: List<Choice>,
    val error: ErrorResponse? = null
)

data class Choice(
    val message: ApiMessage,
    val finishReason: String? = null
)

data class ErrorResponse(
    val code: Int,
    val message: String
)

