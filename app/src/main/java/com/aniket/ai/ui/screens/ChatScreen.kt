package com.aniket.ai.ui.screens

import android.Manifest
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil.compose.AsyncImage
import com.aniket.ai.data.model.ChatMessage
import com.aniket.ai.data.model.MessageRole
import com.aniket.ai.ui.theme.*
import com.aniket.ai.viewmodel.ChatViewModel
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatScreen(
    conversationId: String?,
    chatViewModel: ChatViewModel,
    onNavigateBack: () -> Unit,
    onOpenHistory: () -> Unit
) {
    val uiState by chatViewModel.uiState.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val listState = rememberLazyListState()
    val scope = rememberCoroutineScope()
    var showRenameDialog by remember { mutableStateOf(false) }
    var renameText by remember { mutableStateOf("") }
    var tts by remember { mutableStateOf<TextToSpeech?>(null) }
    var isSpeaking by remember { mutableStateOf(false) }

    // Initialize conversation
    LaunchedEffect(conversationId) {
        if (conversationId != null) {
            chatViewModel.loadConversation(conversationId)
        }
    }

    // TTS initialization
    LaunchedEffect(Unit) {
        tts = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                tts?.language = Locale.getDefault()
            }
        }
    }

    DisposableEffect(Unit) {
        onDispose { tts?.shutdown() }
    }

    // Speech-to-text
    val speechLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
            ?.firstOrNull()?.let { text ->
                chatViewModel.setInputText(uiState.inputText + text)
            }
    }

    // Image picker
    val imagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri -> chatViewModel.setSelectedImage(uri) }

    // Camera
    var cameraImageUri by remember { mutableStateOf<Uri?>(null) }
    val cameraLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.TakePicture()
    ) { success ->
        if (success) chatViewModel.setSelectedImage(cameraImageUri)
    }

    // Scroll to bottom
    LaunchedEffect(uiState.messages.size) {
        if (uiState.messages.isNotEmpty()) {
            listState.animateScrollToItem(uiState.messages.size - 1)
        }
    }

    Scaffold(
        containerColor = DeepBlack,
        topBar = {
            ChatTopBar(
                conversationId = uiState.currentConversationId,
                onNavigateBack = onNavigateBack,
                onRename = {
                    renameText = ""
                    showRenameDialog = true
                },
                onOpenHistory = onOpenHistory
            )
        },
        bottomBar = {
            ChatInputBar(
                text = uiState.inputText,
                onTextChange = chatViewModel::setInputText,
                selectedImageUri = uiState.selectedImageUri,
                isLoading = uiState.isLoading,
                onSend = { chatViewModel.sendMessage(uiState.inputText) },
                onImagePick = {
                    imagePicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                },
                onCameraCapture = {
                    val file = java.io.File(context.cacheDir, "camera_${System.currentTimeMillis()}.jpg")
                    val uri = androidx.core.content.FileProvider.getUriForFile(
                        context, "${context.packageName}.fileprovider", file
                    )
                    cameraImageUri = uri
                    cameraLauncher.launch(uri)
                },
                onVoiceInput = {
                    val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault())
                        putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak to Aniket AI...")
                    }
                    try { speechLauncher.launch(intent) } catch (_: Exception) {}
                },
                onRemoveImage = { chatViewModel.setSelectedImage(null) }
            )
        }
    ) { paddingValues ->
        if (uiState.messages.isEmpty()) {
            EmptyChatState(modifier = Modifier.padding(paddingValues))
        } else {
            LazyColumn(
                state = listState,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(uiState.messages, key = { it.id }) { message ->
                    ChatBubble(
                        message = message,
                        onCopy = { content ->
                            val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                            clipboard.setPrimaryClip(ClipData.newPlainText("AI Response", content))
                        },
                        onSpeak = { content ->
                            if (isSpeaking) {
                                tts?.stop()
                                isSpeaking = false
                            } else {
                                tts?.speak(content, TextToSpeech.QUEUE_FLUSH, null, null)
                                isSpeaking = true
                            }
                        },
                        onShare = { content ->
                            val intent = Intent(Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(Intent.EXTRA_TEXT, content)
                            }
                            context.startActivity(Intent.createChooser(intent, "Share via"))
                        },
                        onRegenerate = { chatViewModel.regenerateLastResponse() },
                        isLast = message == uiState.messages.last(),
                        isSpeaking = isSpeaking
                    )
                }
            }
        }
    }

    // Rename dialog
    if (showRenameDialog) {
        AlertDialog(
            onDismissRequest = { showRenameDialog = false },
            containerColor = CardDark,
            title = { Text("Rename Chat", color = TextPrimary) },
            text = {
                OutlinedTextField(
                    value = renameText,
                    onValueChange = { renameText = it },
                    placeholder = { Text("Chat name", color = TextHint) },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = DeepPurple,
                        unfocusedBorderColor = GlassBorder,
                        focusedTextColor = TextPrimary,
                        unfocusedTextColor = TextPrimary
                    )
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    if (renameText.isNotBlank()) {
                        uiState.currentConversationId?.let {
                            chatViewModel.renameConversation(it, renameText)
                        }
                    }
                    showRenameDialog = false
                }) { Text("Rename", color = DeepPurple) }
            },
            dismissButton = {
                TextButton(onClick = { showRenameDialog = false }) {
                    Text("Cancel", color = TextSecondary)
                }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ChatTopBar(
    conversationId: String?,
    onNavigateBack: () -> Unit,
    onRename: () -> Unit,
    onOpenHistory: () -> Unit
) {
    var showMenu by remember { mutableStateOf(false) }
    TopAppBar(
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                AniketLogoSmall()
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text("Aniket AI", style = MaterialTheme.typography.titleMedium, color = TextPrimary)
                    Text("Active", style = MaterialTheme.typography.labelSmall, color = AccentGreen)
                }
            }
        },
        navigationIcon = {
            IconButton(onClick = onNavigateBack) {
                Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = TextSecondary)
            }
        },
        actions = {
            IconButton(onClick = { showMenu = true }) {
                Icon(Icons.Default.MoreVert, contentDescription = "More", tint = TextSecondary)
            }
            DropdownMenu(
                expanded = showMenu,
                onDismissRequest = { showMenu = false },
                modifier = Modifier.background(CardDark)
            ) {
                DropdownMenuItem(
                    text = { Text("Rename Chat", color = TextPrimary) },
                    onClick = { showMenu = false; onRename() },
                    leadingIcon = { Icon(Icons.Outlined.Edit, null, tint = TextSecondary) }
                )
                DropdownMenuItem(
                    text = { Text("History", color = TextPrimary) },
                    onClick = { showMenu = false; onOpenHistory() },
                    leadingIcon = { Icon(Icons.Outlined.History, null, tint = TextSecondary) }
                )
            }
        },
        colors = TopAppBarDefaults.topAppBarColors(containerColor = DarkCharcoal)
    )
}

@Composable
private fun EmptyChatState(modifier: Modifier = Modifier) {
    Column(
        modifier = modifier.fillMaxSize(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Box(
            modifier = Modifier
                .size(80.dp)
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.linearGradient(listOf(DeepPurple.copy(0.2f), ElectricBlue.copy(0.2f)))),
            contentAlignment = Alignment.Center
        ) {
            Text("AI", color = DeepPurple, fontWeight = FontWeight.ExtraBold, fontSize = 30.sp)
        }
        Spacer(modifier = Modifier.height(16.dp))
        Text("Start a conversation", style = MaterialTheme.typography.headlineMedium, color = TextPrimary)
        Spacer(modifier = Modifier.height(8.dp))
        Text("Ask me anything!", style = MaterialTheme.typography.bodyMedium, color = TextSecondary)
    }
}

@Composable
fun ChatBubble(
    message: ChatMessage,
    onCopy: (String) -> Unit,
    onSpeak: (String) -> Unit,
    onShare: (String) -> Unit,
    onRegenerate: () -> Unit,
    isLast: Boolean,
    isSpeaking: Boolean
) {
    val isUser = message.role == MessageRole.USER
    val timeFormat = SimpleDateFormat("h:mm a", Locale.getDefault())

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = if (isUser) Alignment.End else Alignment.Start
    ) {
        if (!isUser) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.padding(bottom = 4.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(24.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(DeepPurple, ElectricBlue))),
                    contentAlignment = Alignment.Center
                ) {
                    Text("A", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                }
                Spacer(modifier = Modifier.width(6.dp))
                Text("Aniket AI", style = MaterialTheme.typography.labelMedium, color = TextSecondary)
            }
        }

        // Loading indicator
        if (message.isLoading) {
            LoadingBubble()
            return@Column
        }

        // Image preview
        message.imageUri?.let { uri ->
            AsyncImage(
                model = uri,
                contentDescription = "Uploaded image",
                modifier = Modifier
                    .size(160.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .border(1.dp, GlassBorder, RoundedCornerShape(16.dp)),
                contentScale = ContentScale.Crop
            )
            Spacer(modifier = Modifier.height(6.dp))
        }

        // Message bubble
        Box(
            modifier = Modifier
                .widthIn(max = 300.dp)
                .clip(
                    RoundedCornerShape(
                        topStart = if (isUser) 20.dp else 4.dp,
                        topEnd = if (isUser) 4.dp else 20.dp,
                        bottomStart = 20.dp,
                        bottomEnd = 20.dp
                    )
                )
                .then(
                    if (isUser) Modifier.background(
                        Brush.linearGradient(listOf(UserBubbleGradientStart, UserBubbleGradientEnd))
                    )
                    else Modifier.background(AIBubble).border(
                        1.dp,
                        GlassBorder,
                        RoundedCornerShape(topStart = 4.dp, topEnd = 20.dp, bottomStart = 20.dp, bottomEnd = 20.dp)
                    )
                )
                .padding(horizontal = 16.dp, vertical = 12.dp)
        ) {
            Text(
                text = message.content,
                color = if (message.isError) AccentRed else TextPrimary,
                style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 22.sp),
                fontFamily = if (message.content.contains("```")) FontFamily.Monospace else FontFamily.Default
            )
        }

        // Timestamp
        Text(
            text = timeFormat.format(Date(message.timestamp)),
            style = MaterialTheme.typography.labelSmall,
            color = TextHint,
            modifier = Modifier.padding(top = 4.dp, start = 4.dp, end = 4.dp)
        )

        // AI message actions
        if (!isUser && !message.isLoading) {
            AnimatedVisibility(visible = isLast) {
                Row(
                    modifier = Modifier.padding(top = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    ActionChip(
                        icon = Icons.Outlined.ContentCopy,
                        label = "Copy",
                        onClick = { onCopy(message.content) }
                    )
                    ActionChip(
                        icon = if (isSpeaking) Icons.Filled.StopCircle else Icons.Outlined.VolumeUp,
                        label = if (isSpeaking) "Stop" else "Speak",
                        onClick = { onSpeak(message.content) }
                    )
                    ActionChip(
                        icon = Icons.Outlined.Share,
                        label = "Share",
                        onClick = { onShare(message.content) }
                    )
                    ActionChip(
                        icon = Icons.Outlined.Refresh,
                        label = "Retry",
                        onClick = onRegenerate
                    )
                }
            }
        }
    }
}

@Composable
private fun ActionChip(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(8.dp),
        color = CardDark,
        border = BorderStroke(1.dp, GlassBorder),
        modifier = Modifier.height(28.dp)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = label, tint = TextSecondary, modifier = Modifier.size(12.dp))
            Spacer(modifier = Modifier.width(4.dp))
            Text(label, style = MaterialTheme.typography.labelSmall, color = TextSecondary)
        }
    }
}

@Composable
private fun LoadingBubble() {
    val infiniteTransition = rememberInfiniteTransition(label = "loading")
    val alpha by infiniteTransition.animateFloat(
        initialValue = 0.3f, targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(600), repeatMode = RepeatMode.Reverse
        ),
        label = "dotAlpha"
    )
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(topStart = 4.dp, topEnd = 20.dp, bottomStart = 20.dp, bottomEnd = 20.dp))
            .background(AIBubble)
            .border(1.dp, GlassBorder, RoundedCornerShape(topStart = 4.dp, topEnd = 20.dp, bottomStart = 20.dp, bottomEnd = 20.dp))
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            repeat(3) { index ->
                val dotAlpha by rememberInfiniteTransition(label = "dot$index").animateFloat(
                    initialValue = 0.3f, targetValue = 1f,
                    animationSpec = infiniteRepeatable(
                        animation = tween(600, delayMillis = index * 200),
                        repeatMode = RepeatMode.Reverse
                    ),
                    label = "dotAlpha$index"
                )
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(DeepPurple.copy(alpha = dotAlpha))
                )
            }
        }
    }
}

@Composable
private fun ChatInputBar(
    text: String,
    onTextChange: (String) -> Unit,
    selectedImageUri: Uri?,
    isLoading: Boolean,
    onSend: () -> Unit,
    onImagePick: () -> Unit,
    onCameraCapture: () -> Unit,
    onVoiceInput: () -> Unit,
    onRemoveImage: () -> Unit
) {
    Surface(
        color = DarkCharcoal,
        tonalElevation = 8.dp
    ) {
        Column(
            modifier = Modifier
                .navigationBarsPadding()
                .imePadding()
                .padding(horizontal = 12.dp, vertical = 8.dp)
        ) {
            // Image preview
            AnimatedVisibility(visible = selectedImageUri != null) {
                selectedImageUri?.let { uri ->
                    Box(modifier = Modifier.padding(bottom = 8.dp)) {
                        AsyncImage(
                            model = uri,
                            contentDescription = "Selected image",
                            modifier = Modifier
                                .size(80.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .border(1.dp, DeepPurple, RoundedCornerShape(12.dp)),
                            contentScale = ContentScale.Crop
                        )
                        IconButton(
                            onClick = onRemoveImage,
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .size(24.dp)
                                .clip(CircleShape)
                                .background(AccentRed)
                        ) {
                            Icon(Icons.Default.Close, null, tint = Color.White, modifier = Modifier.size(14.dp))
                        }
                    }
                }
            }

            Row(
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // Attachment button
                IconButton(onClick = onImagePick) {
                    Icon(Icons.Outlined.Image, contentDescription = "Gallery", tint = TextSecondary)
                }
                // Camera button  
                IconButton(onClick = onCameraCapture) {
                    Icon(Icons.Outlined.PhotoCamera, contentDescription = "Camera", tint = TextSecondary)
                }

                // Text field
                OutlinedTextField(
                    value = text,
                    onValueChange = onTextChange,
                    modifier = Modifier.weight(1f),
                    placeholder = { Text("Message Aniket AI...", color = TextHint) },
                    maxLines = 5,
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = DeepPurple,
                        unfocusedBorderColor = GlassBorder,
                        focusedTextColor = TextPrimary,
                        unfocusedTextColor = TextPrimary,
                        cursorColor = DeepPurple,
                        focusedContainerColor = CardDark,
                        unfocusedContainerColor = CardDark
                    ),
                    shape = RoundedCornerShape(24.dp)
                )

                // Voice button
                IconButton(onClick = onVoiceInput, enabled = !isLoading) {
                    Icon(Icons.Outlined.Mic, contentDescription = "Voice", tint = TextSecondary)
                }

                // Send/Stop button
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(
                            if (isLoading) Brush.linearGradient(listOf(AccentRed, AccentRed))
                            else if (text.isNotBlank() || selectedImageUri != null)
                                Brush.linearGradient(listOf(DeepPurple, ElectricBlue))
                            else Brush.linearGradient(listOf(TextHint, TextHint))
                        )
                        .clickable(
                            enabled = !isLoading || true,
                            onClick = onSend
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        if (isLoading) Icons.Default.Stop else Icons.Default.Send,
                        contentDescription = if (isLoading) "Stop" else "Send",
                        tint = Color.White,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }
}

