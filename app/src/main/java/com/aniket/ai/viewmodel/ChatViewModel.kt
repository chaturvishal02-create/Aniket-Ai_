package com.aniket.ai.viewmodel

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aniket.ai.data.model.*
import com.aniket.ai.data.repository.AiResult
import com.aniket.ai.data.repository.ChatRepository
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.util.UUID

data class ChatUiState(
    val messages: List<ChatMessage> = emptyList(),
    val isLoading: Boolean = false,
    val error: String? = null,
    val currentConversationId: String? = null,
    val selectedImageUri: Uri? = null,
    val inputText: String = ""
)

class ChatViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = ChatRepository(application)

    private val _uiState = MutableStateFlow(ChatUiState())
    val uiState: StateFlow<ChatUiState> = _uiState.asStateFlow()

    private val _conversations = MutableStateFlow<List<Conversation>>(emptyList())
    val conversations: StateFlow<List<Conversation>> = _conversations.asStateFlow()

    private var dbMessages: List<Message> = emptyList()

    init {
        loadConversations()
    }

    private fun loadConversations() {
        viewModelScope.launch {
            repository.getAllConversations().collect { convList ->
                _conversations.value = convList
            }
        }
    }

    fun startNewConversation() {
        viewModelScope.launch {
            val conv = repository.createConversation()
            _uiState.update {
                it.copy(
                    currentConversationId = conv.id,
                    messages = emptyList(),
                    error = null,
                    selectedImageUri = null,
                    inputText = ""
                )
            }
        }
    }

    fun loadConversation(conversationId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(currentConversationId = conversationId, messages = emptyList()) }
            repository.getMessages(conversationId).collect { msgs ->
                dbMessages = msgs
                _uiState.update {
                    it.copy(
                        messages = msgs.map { m ->
                            ChatMessage(
                                id = m.id,
                                content = m.content,
                                role = m.role,
                                timestamp = m.timestamp,
                                imageUri = m.imageUri
                            )
                        }
                    )
                }
            }
        }
    }

    fun setInputText(text: String) {
        _uiState.update { it.copy(inputText = text) }
    }

    fun setSelectedImage(uri: Uri?) {
        _uiState.update { it.copy(selectedImageUri = uri) }
    }

    fun clearError() {
        _uiState.update { it.copy(error = null) }
    }

    fun sendMessage(text: String) {
        val trimmed = text.trim()
        if (trimmed.isBlank() && _uiState.value.selectedImageUri == null) return
        if (_uiState.value.isLoading) return

        viewModelScope.launch {
            // Ensure conversation exists
            var conversationId = _uiState.value.currentConversationId
            if (conversationId == null) {
                val conv = repository.createConversation()
                conversationId = conv.id
            }

            val imageUri = _uiState.value.selectedImageUri
            val displayContent = if (trimmed.isBlank()) "[Image]" else trimmed

            // Add user message to UI
            val userMsg = ChatMessage(
                content = displayContent,
                role = MessageRole.USER,
                imageUri = imageUri?.toString(),
                timestamp = System.currentTimeMillis()
            )
            val loadingMsg = ChatMessage(
                id = "loading_${UUID.randomUUID()}",
                content = "",
                role = MessageRole.ASSISTANT,
                isLoading = true
            )

            _uiState.update {
                it.copy(
                    messages = it.messages + userMsg + loadingMsg,
                    isLoading = true,
                    selectedImageUri = null,
                    inputText = "",
                    error = null
                )
            }

            // Save user message to DB
            repository.saveMessage(
                Message(
                    conversationId = conversationId,
                    content = displayContent,
                    role = MessageRole.USER,
                    imageUri = imageUri?.toString()
                )
            )

            // Build history (exclude loading msg)
            val history = _uiState.value.messages
                .filter { !it.isLoading && !it.isError }
                .dropLast(1) // drop loading

            // Call AI
            val result = repository.sendMessage(conversationId, trimmed, history, imageUri)

            when (result) {
                is AiResult.Success -> {
                    val aiMsg = ChatMessage(
                        content = result.data,
                        role = MessageRole.ASSISTANT,
                        timestamp = System.currentTimeMillis()
                    )
                    // Save AI message to DB
                    repository.saveMessage(
                        Message(
                            conversationId = conversationId,
                            content = result.data,
                            role = MessageRole.ASSISTANT
                        )
                    )
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages.filter { !it.isLoading } + aiMsg,
                            isLoading = false
                        )
                    }
                }
                is AiResult.Error -> {
                    val errorMsg = ChatMessage(
                        content = "⚠️ ${result.message}",
                        role = MessageRole.ASSISTANT,
                        isError = true,
                        timestamp = System.currentTimeMillis()
                    )
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages.filter { !it.isLoading } + errorMsg,
                            isLoading = false,
                            error = result.message
                        )
                    }
                }
                else -> {}
            }
        }
    }

    fun regenerateLastResponse() {
        val msgs = _uiState.value.messages
        val lastUserMsg = msgs.lastOrNull { it.role == MessageRole.USER } ?: return
        // Remove the last AI response
        val trimmed = msgs.dropLastWhile { it.role == MessageRole.ASSISTANT || it.isLoading }
        _uiState.update { it.copy(messages = trimmed) }
        sendMessage(lastUserMsg.content)
    }

    fun renameConversation(id: String, title: String) {
        viewModelScope.launch { repository.renameConversation(id, title) }
    }

    fun deleteConversation(id: String) {
        viewModelScope.launch {
            repository.deleteConversation(id)
            if (_uiState.value.currentConversationId == id) {
                _uiState.update { it.copy(currentConversationId = null, messages = emptyList()) }
            }
        }
    }

    fun clearAllHistory() {
        viewModelScope.launch {
            repository.deleteAllConversations()
            _uiState.update { it.copy(currentConversationId = null, messages = emptyList()) }
        }
    }

    fun searchConversations(query: String): Flow<List<Conversation>> =
        repository.searchConversations(query)
}

