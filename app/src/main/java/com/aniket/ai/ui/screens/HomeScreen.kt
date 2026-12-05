package com.aniket.ai.ui.screens

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.aniket.ai.data.model.Conversation
import com.aniket.ai.ui.theme.*
import com.aniket.ai.viewmodel.ChatViewModel
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun HomeScreen(
    chatViewModel: ChatViewModel,
    onNewChat: () -> Unit,
    onOpenChat: (String) -> Unit,
    onOpenHistory: () -> Unit,
    onOpenSettings: () -> Unit
) {
    val conversations by chatViewModel.conversations.collectAsStateWithLifecycle()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(DeepBlack)
    ) {
        // Background gradient orbs
        BackgroundOrbs()

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(bottom = 100.dp)
        ) {
            item {
                HomeHeader(onOpenSettings = onOpenSettings, onOpenHistory = onOpenHistory)
            }
            item {
                HeroSection()
            }
            item {
                SuggestedPrompts(onPromptClick = { prompt ->
                    chatViewModel.startNewConversation()
                    chatViewModel.setInputText(prompt)
                    onNewChat()
                })
            }
            if (conversations.isNotEmpty()) {
                item {
                    RecentChatsHeader(onViewAll = onOpenHistory)
                }
                items(conversations.take(5)) { conversation ->
                    RecentChatCard(
                        conversation = conversation,
                        onClick = { onOpenChat(conversation.id) }
                    )
                }
            }
        }

        // Floating New Chat button
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            contentAlignment = Alignment.BottomCenter
        ) {
            NewChatButton(onClick = onNewChat)
        }
    }
}

@Composable
private fun BackgroundOrbs() {
    val infiniteTransition = rememberInfiniteTransition(label = "orbs")
    val offset by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(8000, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "orbOffset"
    )

    Canvas(modifier = Modifier.fillMaxSize()) {
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Color(0x227C4DFF),
                    Color.Transparent
                ),
                radius = 300f
            ),
            radius = 300f,
            center = Offset(size.width * 0.1f, size.height * (0.1f + offset * 0.05f))
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Color(0x22448AFF),
                    Color.Transparent
                ),
                radius = 250f
            ),
            radius = 250f,
            center = Offset(size.width * 0.9f, size.height * (0.3f - offset * 0.05f))
        )
    }
}

@Composable
private fun HomeHeader(onOpenSettings: () -> Unit, onOpenHistory: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .statusBarsPadding()
            .padding(horizontal = 20.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            AniketLogoSmall()
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = "Aniket AI",
                style = MaterialTheme.typography.titleLarge,
                color = TextPrimary,
                fontWeight = FontWeight.Bold
            )
        }
        Row {
            IconButton(onClick = onOpenHistory) {
                Icon(
                    Icons.Outlined.History,
                    contentDescription = "History",
                    tint = TextSecondary
                )
            }
            IconButton(onClick = onOpenSettings) {
                Icon(
                    Icons.Outlined.Settings,
                    contentDescription = "Settings",
                    tint = TextSecondary
                )
            }
        }
    }
}

@Composable
fun AniketLogoSmall() {
    Box(
        modifier = Modifier
            .size(36.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(
                Brush.linearGradient(
                    colors = listOf(DeepPurple, ElectricBlue)
                )
            ),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = "A",
            color = Color.White,
            fontWeight = FontWeight.ExtraBold,
            fontSize = 18.sp
        )
    }
}

@Composable
private fun HeroSection() {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp, vertical = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Large logo
        Box(
            modifier = Modifier
                .size(96.dp)
                .clip(RoundedCornerShape(28.dp))
                .background(
                    Brush.linearGradient(
                        colors = listOf(DeepPurple, ElectricBlue)
                    )
                ),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "AI",
                color = Color.White,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 36.sp
            )
        }

        Spacer(modifier = Modifier.height(20.dp))

        Text(
            text = "Hello! I'm Aniket AI.",
            style = MaterialTheme.typography.displayMedium,
            color = TextPrimary,
            fontWeight = FontWeight.Bold
        )

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = "How can I help you today?",
            style = MaterialTheme.typography.bodyLarge,
            color = TextSecondary
        )

        Spacer(modifier = Modifier.height(4.dp))

        Text(
            text = "Your Smart AI Assistant",
            style = MaterialTheme.typography.labelMedium,
            color = DeepPurple
        )
    }
}

@Composable
private fun SuggestedPrompts(onPromptClick: (String) -> Unit) {
    val prompts = listOf(
        Triple("💡", "Explain something to me", "Break down any complex topic"),
        Triple("✉️", "Write a professional email", "Draft emails for any situation"),
        Triple("🎨", "Generate creative ideas", "Brainstorm and inspire"),
        Triple("🖼️", "Analyze an image", "Understand any visual content"),
        Triple("💻", "Help me with programming", "Debug, review, or write code")
    )

    Column(modifier = Modifier.padding(horizontal = 16.dp)) {
        Text(
            text = "Suggested",
            style = MaterialTheme.typography.labelLarge,
            color = TextSecondary,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp)
        )
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(horizontal = 8.dp)
        ) {
            items(prompts) { (emoji, title, subtitle) ->
                SuggestedPromptCard(
                    emoji = emoji,
                    title = title,
                    subtitle = subtitle,
                    onClick = { onPromptClick(title) }
                )
            }
        }
    }
}

@Composable
private fun SuggestedPromptCard(
    emoji: String,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    Card(
        onClick = onClick,
        modifier = Modifier
            .width(160.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = CardDark),
        border = BorderStroke(1.dp, GlassBorder)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = emoji, fontSize = 24.sp)
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = title,
                style = MaterialTheme.typography.bodyMedium,
                color = TextPrimary,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = TextHint,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun RecentChatsHeader(onViewAll: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp, vertical = 16.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = "Recent Chats",
            style = MaterialTheme.typography.titleMedium,
            color = TextPrimary,
            fontWeight = FontWeight.SemiBold
        )
        TextButton(onClick = onViewAll) {
            Text(text = "View All", color = DeepPurple)
        }
    }
}

@Composable
private fun RecentChatCard(conversation: Conversation, onClick: () -> Unit) {
    val dateFormat = SimpleDateFormat("MMM d", Locale.getDefault())
    val dateStr = dateFormat.format(Date(conversation.updatedAt))

    Card(
        onClick = onClick,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 4.dp),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = CardDark),
        border = BorderStroke(1.dp, GlassBorder)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(Brush.linearGradient(listOf(DeepPurple.copy(alpha = 0.3f), ElectricBlue.copy(alpha = 0.3f)))),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Outlined.Chat,
                    contentDescription = null,
                    tint = DeepPurple,
                    modifier = Modifier.size(20.dp)
                )
            }
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = conversation.title,
                    style = MaterialTheme.typography.bodyMedium,
                    color = TextPrimary,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                if (conversation.lastMessage.isNotBlank()) {
                    Text(
                        text = conversation.lastMessage,
                        style = MaterialTheme.typography.bodySmall,
                        color = TextHint,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
            Text(
                text = dateStr,
                style = MaterialTheme.typography.labelSmall,
                color = TextHint
            )
        }
    }
}

@Composable
private fun NewChatButton(onClick: () -> Unit) {
    Button(
        onClick = onClick,
        modifier = Modifier
            .fillMaxWidth()
            .height(56.dp),
        shape = RoundedCornerShape(28.dp),
        colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
        contentPadding = PaddingValues(0.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.linearGradient(listOf(DeepPurple, ElectricBlue)),
                    RoundedCornerShape(28.dp)
                ),
            contentAlignment = Alignment.Center
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Icon(Icons.Default.Add, contentDescription = null, tint = Color.White)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "New Chat",
                    color = Color.White,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 16.sp
                )
            }
        }
    }
}

