plugins {
    alias(libs.plugins.android.application)
}

android {
    namespace = "com.example.lynxhybridapp"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.example.lynxhybridapp"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        
        // 强制只使用 ARM64 架构
        ndk {
            abiFilters.add("arm64-v8a")
        }
    }

    packaging {
        jniLibs {
            pickFirsts.add("**/libc++_shared.so")
            pickFirsts.add("**/liblynx.so")
            pickFirsts.add("**/libkrypton.so")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {

    implementation(libs.appcompat)
    implementation(libs.material)
    implementation(libs.activity)
    implementation(libs.constraintlayout)
    testImplementation(libs.junit)
    androidTestImplementation(libs.ext.junit)
    androidTestImplementation(libs.espresso.core)
    // 1. Lynx 核心引擎 (必需)
// 负责解析 Bundle、布局和渲染
    implementation("org.lynxsdk.lynx:lynx:3.4.1")
    implementation("org.lynxsdk.lynx:lynx-jssdk:3.4.1")
    implementation("org.lynxsdk.lynx:lynx-trace:3.4.1")
    implementation("org.lynxsdk.lynx:primjs:2.14.1")
// 2. 图片服务 (Image Service) - 聊天App必选
// Lynx 默认使用 Facebook 的 Fresco 库来加载图片 (头像、发送的图片)
    implementation("org.lynxsdk.lynx:lynx-service-image:3.4.1")
// Fresco 图片库依赖 (Lynx 图片服务底层依赖这个)
    implementation("com.facebook.fresco:fresco:2.3.0")
    implementation("com.facebook.fresco:animated-gif:2.3.0")
// 支持 GIF
    implementation("com.facebook.fresco:animated-webp:2.3.0")
// 支持 WebP 动图
    implementation("com.facebook.fresco:webpsupport:2.3.0")
    implementation("com.facebook.fresco:animated-base:2.3.0")
// 3. 网络与日志服务 (Http & Log)
// 提供基础的网络请求能力和调试日志
    implementation("com.squareup.okhttp3:okhttp:4.9.0")
// Http服务依赖 okhttp
    implementation("org.lynxsdk.lynx:lynx-service-log:3.4.1")
    implementation("org.lynxsdk.lynx:lynx-service-http:3.4.1")
}