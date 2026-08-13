# Add project specific ProGuard / R8 rules here.

# R8 Optimization Control
-repackageclasses ''
-allowaccessmodification
-dontusemixedcaseclassnames
-skipnonpubliclibraryclasses

# Preserve line numbers and attributes required for stack trace de-obfuscation in Play Console
-keepattributes SourceFile,LineNumberTable,*Annotation*,Signature,InnerClasses,EnclosingMethod

# Capacitor Core & Plugin Keep Rules
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * { @com.getcapacitor.PluginMethod *; }
-keep class * extends com.getcapacitor.Plugin { *; }
-dontwarn com.getcapacitor.**

# WebView JS Bridge Keep Rules
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keepclassmembers class * { @android.webkit.JavascriptInterface public *; }
-keepclassmembers class * extends android.webkit.WebViewClient { public *; }
-keepclassmembers class * extends android.webkit.WebChromeClient { public *; }

# Cordova Compatibility
-keep class org.apache.cordova.CordovaPlugin { *; }
-keepclassmembers class * extends org.apache.cordova.CordovaPlugin {
    public <init>(...);
}

# App Native Activities & Application
-keep public class com.seongjinstudio.app.MainActivity { public *; }

# Kotlin & Serialization
-keepclassmembers class * {
    @com.google.gson.annotations.SerializedName <fields>;
}
-dontwarn kotlin.reflect.**
-dontwarn org.codehaus.mojo.animal_sniffer.IgnoreJRERequirement

# Google Play Services & AdMob Keep Rules
-keep class com.google.android.gms.ads.** {
    public *;
}
-dontwarn com.google.android.gms.**


