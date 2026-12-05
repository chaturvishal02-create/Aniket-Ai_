package com.aniket.ai.ui

import androidx.compose.runtime.Composable
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.aniket.ai.ui.screens.*
import com.aniket.ai.viewmodel.ChatViewModel

sealed class Screen(val route: String) {
    object Home : Screen("home")
    object Chat : Screen("chat/{conversationId}") {
        fun createRoute(conversationId: String? = null) =
            if (conversationId != null) "chat/$conversationId" else "chat/new"
    }
    object History : Screen("history")
    object Settings : Screen("settings")
    object About : Screen("about")
}

@Composable
fun AniketAIApp() {
    val navController = rememberNavController()
    val chatViewModel: ChatViewModel = viewModel()

    NavHost(
        navController = navController,
        startDestination = Screen.Home.route
    ) {
        composable(Screen.Home.route) {
            HomeScreen(
                chatViewModel = chatViewModel,
                onNewChat = {
                    chatViewModel.startNewConversation()
                    navController.navigate(Screen.Chat.createRoute())
                },
                onOpenChat = { conversationId ->
                    navController.navigate(Screen.Chat.createRoute(conversationId))
                },
                onOpenHistory = { navController.navigate(Screen.History.route) },
                onOpenSettings = { navController.navigate(Screen.Settings.route) }
            )
        }

        composable(
            route = Screen.Chat.route,
            arguments = listOf(navArgument("conversationId") { type = NavType.StringType })
        ) { backStack ->
            val conversationId = backStack.arguments?.getString("conversationId")
            ChatScreen(
                conversationId = if (conversationId == "new") null else conversationId,
                chatViewModel = chatViewModel,
                onNavigateBack = { navController.popBackStack() },
                onOpenHistory = { navController.navigate(Screen.History.route) }
            )
        }

        composable(Screen.History.route) {
            HistoryScreen(
                chatViewModel = chatViewModel,
                onOpenChat = { conversationId ->
                    navController.navigate(Screen.Chat.createRoute(conversationId))
                },
                onNavigateBack = { navController.popBackStack() }
            )
        }

        composable(Screen.Settings.route) {
            SettingsScreen(
                chatViewModel = chatViewModel,
                onNavigateBack = { navController.popBackStack() },
                onOpenAbout = { navController.navigate(Screen.About.route) }
            )
        }

        composable(Screen.About.route) {
            AboutScreen(onNavigateBack = { navController.popBackStack() })
        }
    }
}

