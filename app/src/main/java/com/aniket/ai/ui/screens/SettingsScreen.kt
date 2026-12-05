package com.aniket.ai.ui.screens

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aniket.ai.ui.theme.*
import com.aniket.ai.viewmodel.ChatViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    chatViewModel: ChatViewModel,
    onNavigateBack: () -> Unit,
    onOpenAbout: () -> Unit
) {
    var showClearDialog by remember { mutableStateOf(false) }

    Scaffold(
        containerColor = DeepBlack,
        topBar = {
            TopAppBar(
                title = { Text("Settings", color = TextPrimary, fontWeight = FontWeight.Bold) },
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
                .verticalScroll(rememberScrollState())
        ) {
            // App info card
            SettingsSectionHeader("App Information")
            SettingsCard {
                SettingsItem(
                    icon = Icons.Outlined.Info,
                    title = "App Version",
                    value = "1.0.0",
                    iconTint = ElectricBlue
                )
                SettingsDivider()
                SettingsItem(
                    icon = Icons.Outlined.SmartToy,
                    title = "AI Model",
                    value = "Gemini Pro (Multimodal)",
                    iconTint = DeepPurple
                )
                SettingsDivider()
                SettingsItem(
                    icon = Icons.Outlined.Person,
                    title = "Developer",
                    value = "Aniket Mhaske",
                    iconTint = AccentGreen
                )
            }

            SettingsSectionHeader("AI & Chat")
            SettingsCard {
                SettingsItem(
                    icon = Icons.Outlined.Psychology,
                    title = "AI Provider",
                    value = "Google Gemini API",
                    iconTint = DeepPurple
                )
                SettingsDivider()
                SettingsItem(
                    icon = Icons.Outlined.Memory,
                    title = "Context Length",
                    value = "Last 20 messages",
                    iconTint = ElectricBlue
                )
                SettingsDivider()
                SettingsItem(
                    icon = Icons.Outlined.Language,
                    title = "Response Language",
                    value = "Auto (System default)",
                    iconTint = AccentGreen
                )
            }

            SettingsSectionHeader("Voice")
            SettingsCard {
                SettingsItem(
                    icon = Icons.Outlined.Mic,
                    title = "Speech Input",
                    value = "Android Speech Recognition",
                    iconTint = DeepPurple
                )
                SettingsDivider()
                SettingsItem(
                    icon = Icons.Outlined.VolumeUp,
                    title = "Text-to-Speech",
                    value = "Android TTS Engine",
                    iconTint = ElectricBlue
                )
            }

            SettingsSectionHeader("Data & Privacy")
            SettingsCard {
                SettingsClickItem(
                    icon = Icons.Outlined.DeleteForever,
                    title = "Clear All Conversations",
                    subtitle = "Permanently delete all chats",
                    iconTint = AccentRed,
                    onClick = { showClearDialog = true }
                )
                SettingsDivider()
                SettingsItem(
                    icon = Icons.Outlined.Security,
                    title = "Data Storage",
                    value = "Local device only",
                    iconTint = AccentGreen
                )
                SettingsDivider()
                SettingsItem(
                    icon = Icons.Outlined.Lock,
                    title = "API Security",
                    value = "Server-side key management",
                    iconTint = DeepPurple
                )
            }

            SettingsSectionHeader("About")
            SettingsCard {
                SettingsClickItem(
                    icon = Icons.Outlined.Info,
                    title = "About Aniket AI",
                    subtitle = "Version info & developer details",
                    iconTint = ElectricBlue,
                    onClick = onOpenAbout
                )
                SettingsDivider()
                SettingsClickItem(
                    icon = Icons.Outlined.Feedback,
                    title = "Send Feedback",
                    subtitle = "Report issues or suggestions",
                    iconTint = AccentGreen,
                    onClick = {}
                )
                SettingsDivider()
                SettingsClickItem(
                    icon = Icons.Outlined.Description,
                    title = "Privacy Policy",
                    subtitle = "How we handle your data",
                    iconTint = TextSecondary,
                    onClick = {}
                )
            }

            Spacer(modifier = Modifier.height(32.dp))
        }
    }

    if (showClearDialog) {
        AlertDialog(
            onDismissRequest = { showClearDialog = false },
            containerColor = CardDark,
            title = { Text("Clear All Conversations?", color = TextPrimary) },
            text = { Text("All conversations and messages will be permanently deleted.", color = TextSecondary) },
            confirmButton = {
                TextButton(onClick = {
                    chatViewModel.clearAllHistory()
                    showClearDialog = false
                }) { Text("Clear All", color = AccentRed) }
            },
            dismissButton = {
                TextButton(onClick = { showClearDialog = false }) {
                    Text("Cancel", color = TextSecondary)
                }
            }
        )
    }
}

@Composable
private fun SettingsSectionHeader(title: String) {
    Text(
        text = title,
        style = MaterialTheme.typography.labelLarge,
        color = DeepPurple,
        fontWeight = FontWeight.SemiBold,
        modifier = Modifier.padding(horizontal = 20.dp, vertical = 12.dp)
    )
}

@Composable
private fun SettingsCard(content: @Composable ColumnScope.() -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 4.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = CardDark),
        border = BorderStroke(1.dp, GlassBorder)
    ) {
        Column(content = content)
    }
}

@Composable
private fun SettingsDivider() {
    HorizontalDivider(
        modifier = Modifier.padding(horizontal = 60.dp),
        color = GlassBorder,
        thickness = 0.5.dp
    )
}

@Composable
private fun SettingsItem(
    icon: ImageVector,
    title: String,
    value: String,
    iconTint: Color
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(iconTint.copy(alpha = 0.1f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, null, tint = iconTint, modifier = Modifier.size(20.dp))
        }
        Spacer(modifier = Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(text = title, color = TextPrimary, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
            Text(text = value, color = TextHint, style = MaterialTheme.typography.bodySmall)
        }
    }
}

@Composable
private fun SettingsClickItem(
    icon: ImageVector,
    title: String,
    subtitle: String,
    iconTint: Color,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(iconTint.copy(alpha = 0.1f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, null, tint = iconTint, modifier = Modifier.size(20.dp))
        }
        Spacer(modifier = Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(text = title, color = TextPrimary, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
            Text(text = subtitle, color = TextHint, style = MaterialTheme.typography.bodySmall)
        }
        Icon(Icons.Default.ChevronRight, null, tint = TextHint)
    }
}

