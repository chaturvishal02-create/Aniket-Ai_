package com.aniket.ai.ui.screens

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aniket.ai.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AboutScreen(onNavigateBack: () -> Unit) {
    Scaffold(
        containerColor = DeepBlack,
        topBar = {
            TopAppBar(
                title = { Text("About", color = TextPrimary, fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.Default.ArrowBack, null, tint = TextSecondary)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = DarkCharcoal)
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(32.dp))

            // Large logo
            Box(
                modifier = Modifier
                    .size(120.dp)
                    .clip(RoundedCornerShape(36.dp))
                    .background(
                        Brush.linearGradient(listOf(DeepPurple, ElectricBlue))
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    "AI",
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 48.sp
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            Text(
                "Aniket AI",
                style = MaterialTheme.typography.displayMedium,
                color = TextPrimary,
                fontWeight = FontWeight.Bold
            )
            Text(
                "Your Smart AI Assistant",
                style = MaterialTheme.typography.bodyLarge,
                color = DeepPurple
            )
            Text(
                "Version 1.0.0",
                style = MaterialTheme.typography.bodySmall,
                color = TextHint
            )

            Spacer(modifier = Modifier.height(32.dp))

            // Feature highlights
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = CardDark),
                border = BorderStroke(1.dp, GlassBorder)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        "Features",
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    FeatureRow(icon = "🤖", title = "Multimodal AI", desc = "Text, image & voice")
                    FeatureRow(icon = "🗣️", title = "Voice Interaction", desc = "Speech-to-text & TTS")
                    FeatureRow(icon = "🖼️", title = "Image Analysis", desc = "Vision AI understanding")
                    FeatureRow(icon = "💬", title = "Chat History", desc = "Persistent conversations")
                    FeatureRow(icon = "🔒", title = "Secure Backend", desc = "API keys never exposed")
                    FeatureRow(icon = "🌙", title = "Premium Dark UI", desc = "Beautiful glassmorphism")
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Developer card
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = CardDark),
                border = BorderStroke(1.dp, GlassBorder)
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .size(64.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(DeepPurple, ElectricBlue))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("AM", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 22.sp)
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        "Aniket Mhaske",
                        style = MaterialTheme.typography.titleLarge,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        "Android Developer & AI Engineer",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        "Built with ❤️ using Kotlin, Jetpack Compose,\nMaterial 3, and Google AI.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextHint,
                        textAlign = TextAlign.Center
                    )
                }
            }

            // Tech stack
            Spacer(modifier = Modifier.height(20.dp))
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = CardDark),
                border = BorderStroke(1.dp, GlassBorder)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        "Tech Stack",
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    TechChipRow(listOf("Kotlin", "Jetpack Compose", "Material 3", "MVVM"))
                    Spacer(modifier = Modifier.height(8.dp))
                    TechChipRow(listOf("Room DB", "Retrofit", "Coroutines", "Coil"))
                    Spacer(modifier = Modifier.height(8.dp))
                    TechChipRow(listOf("Google AI", "Speech API", "TTS", "FileProvider"))
                }
            }

            Spacer(modifier = Modifier.height(40.dp))

            Text(
                "© 2024 Aniket Mhaske. All rights reserved.",
                style = MaterialTheme.typography.labelSmall,
                color = TextHint,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(24.dp))
        }
    }
}

@Composable
private fun FeatureRow(icon: String, title: String, desc: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(icon, fontSize = 20.sp)
        Spacer(modifier = Modifier.width(12.dp))
        Column {
            Text(title, color = TextPrimary, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
            Text(desc, color = TextHint, style = MaterialTheme.typography.bodySmall)
        }
    }
}

@Composable
private fun TechChipRow(tags: List<String>) {
    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        tags.forEach { tag ->
            Surface(
                shape = RoundedCornerShape(8.dp),
                color = DeepPurple.copy(alpha = 0.15f),
                border = BorderStroke(1.dp, DeepPurple.copy(alpha = 0.3f))
            ) {
                Text(
                    tag,
                    color = LightPurple,
                    style = MaterialTheme.typography.labelSmall,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                )
            }
        }
    }
}

