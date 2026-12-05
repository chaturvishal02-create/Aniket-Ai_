# Add project specific ProGuard rules here.
# Keep Room entities
-keep class com.aniket.ai.data.model.** { *; }
# Keep Retrofit/Gson models
-keepattributes Signature
-keepattributes *Annotation*
-keep class com.google.gson.** { *; }
-keep class retrofit2.** { *; }
-keepattributes Exceptions
# Keep Compose
-keep class androidx.compose.** { *; }

