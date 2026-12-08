# Keep WebView @JavascriptInterface methods and core native bridge/source classes under R8.
-keepattributes *Annotation*,Signature,Exceptions
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.reotaku.app.WebActivity$* { *; }
-keep class com.reotaku.app.CatalogSource { *; }
-keep class com.reotaku.app.XdpDns { *; }
-keep class com.reotaku.app.XdpDns$* { *; }
-keep class com.reotaku.app.reotaku_streamSource { *; }
-keep class com.reotaku.app.reotaku_streamSource$* { *; }
-keep class com.reotaku.app.LocalOrigin { *; }
-keep class com.reotaku.app.ExtensionHost { *; }
-keep class com.reotaku.app.ExtensionHost$* { *; }
-keep class com.reotaku.app.MobileMedia { *; }
-keep class com.reotaku.app.OpenSubs { *; }
-keep class com.reotaku.app.AniFlowLab { *; }
-keep class com.reotaku.app.CaptionTranslator { *; }
-keep class com.reotaku.app.TvPlayerActivity { *; }
-dontwarn org.json.**
