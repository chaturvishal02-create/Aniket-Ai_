package com.aniket.ai.network

import com.aniket.ai.data.model.ChatRequest
import com.aniket.ai.data.model.ChatResponse
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.POST

interface AniketAIApiService {
    @POST("api/chat")
    suspend fun sendMessage(@Body request: ChatRequest): Response<ChatResponse>

    @POST("api/chat/vision")
    suspend fun sendMessageWithImage(@Body request: ChatRequest): Response<ChatResponse>
}

