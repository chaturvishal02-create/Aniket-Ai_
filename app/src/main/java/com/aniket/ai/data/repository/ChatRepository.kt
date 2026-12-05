package com.aniket.ai.data.repository

import android.content.Context
import android.net.Uri
import android.util.Base64
import com.aniket.ai.data.local.AniketAIDatabase
import com.aniket.ai.data.model.*
import com.aniket.ai.network.RetrofitClient
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import java.io.InputStream

sealed class AiResult<out T> {
    data class Success<T>(val data: T) : AiResult<T>()
    data class Error(val message: String, val code: Int = -1) : AiResult<Nothing>()
    object Loading : AiResult<Nothing>()
}

class ChatRepository(private val context: Context) {
    private val db = DatabaseProvider.getDatabase(context)
    private val conversationDao = db.conversationDao()
    private val messageDao = db.messageDao()
    private val apiService = RetrofitClient.instance

    // Conversations
    fun getAllConversations(): Flow<List<Conversation>> = conversationDao.getAllConversations()

    fun searchConversations(query: String): Flow<List<Conversation>> =
        conversationDao.searchConversations(query)

    suspend fun createConversation(title: String = "New Chat"): Conversation {
        val conv = Conversation(title = title)
        conversationDao.insertConversation(conv)
        return conv
    }

    suspend fun renameConversation(id: String, title: String) {
        conversationDao.renameConversation(id, title, System.currentTimeMillis())
    }

    suspend fun deleteConversation(id: String) {
        conversationDao.deleteConversationById(id)
        messageDao.deleteMessagesForConversation(id)
    }

    suspend fun deleteAllConversations() {
        conversationDao.deleteAllConversations()
        messageDao.deleteAllMessages()
    }

    // Messages
    fun getMessages(conversationId: String): Flow<List<Message>> =
        messageDao.getMessagesForConversation(conversationId)

    suspend fun saveMessage(message: Message) {
        messageDao.insertMessage(message)
        conversationDao.updateLastMessage(
            message.conversationId,
            message.content.take(60),
            System.currentTimeMillis()
        )
        // Auto-title conversation from first user message
        val count = messageDao.getMessageCount(message.conversationId)
        if (count <= 2 && message.role == MessageRole.USER) {
            val title = message.content.take(40).trim()
            if (title.isNotBlank()) {
                conversationDao.renameConversation(
                    message.conversationId,
                    title,
                    System.currentTimeMillis()
                )
            }
        }
    }

    // AI Chat
    suspend fun sendMessage(
        conversationId: String,
        userMessage: String,
        history: List<ChatMessage>,
        imageUri: Uri? = null
    ): AiResult<String> = withContext(Dispatchers.IO) {
        try {
            val apiMessages = history.takeLast(20).map { msg ->
                ApiMessage(
                    role = if (msg.role == MessageRole.USER) "user" else "assistant",
                    content = msg.content
                )
            }

            val request = if (imageUri != null) {
                val (base64, mimeType) = encodeImageToBase64(imageUri)
                ChatRequest(
                    messages = apiMessages,
                    imageBase64 = base64,
                    imageMimeType = mimeType
                )
            } else {
                ChatRequest(messages = apiMessages)
            }

            val endpoint = if (imageUri != null) apiService.sendMessageWithImage(request)
            else apiService.sendMessage(request)

            if (endpoint.isSuccessful) {
                val body = endpoint.body()
                val content = body?.choices?.firstOrNull()?.message?.content
                if (content != null) {
                    AiResult.Success(content)
                } else {
                    AiResult.Error("Empty response from AI service")
                }
            } else {
                AiResult.Error("Server error: ${endpoint.code()} ${endpoint.message()}", endpoint.code())
            }
        } catch (e: Exception) {
            AiResult.Error(e.localizedMessage ?: "Network error. Please check your connection.")
        }
    }

    private suspend fun encodeImageToBase64(uri: Uri): Pair<String, String> =
        withContext(Dispatchers.IO) {
            val inputStream: InputStream? = context.contentResolver.openInputStream(uri)
            val mimeType = context.contentResolver.getType(uri) ?: "image/jpeg"
            val bytes = inputStream?.readBytes() ?: ByteArray(0)
            val base64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
            Pair(base64, mimeType)
        }
}

// Singleton Room DB provider
object DatabaseProvider {
    @Volatile
    private var INSTANCE: AniketAIDatabase? = null

    fun getDatabase(context: Context): AniketAIDatabase {
        return INSTANCE ?: synchronized(this) {
            val instance = androidx.room.Room.databaseBuilder(
                context.applicationContext,
                AniketAIDatabase::class.java,
                AniketAIDatabase.DATABASE_NAME
            ).fallbackToDestructiveMigration().build()
            INSTANCE = instance
            instance
        }
    }
}

