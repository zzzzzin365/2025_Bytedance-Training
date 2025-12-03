package com.example.lynxhybridapp;

import android.app.Application;

import com.facebook.drawee.backends.pipeline.Fresco;
import com.lynx.tasm.LynxEnv;

import android.app.Application;
import android.util.Log;

import com.facebook.drawee.backends.pipeline.Fresco;
import com.facebook.imagepipeline.core.ImagePipelineConfig;
import com.facebook.imagepipeline.memory.PoolConfig;
import com.facebook.imagepipeline.memory.PoolFactory;
import com.lynx.tasm.LynxEnv;
import com.lynx.tasm.service.LynxServiceCenter;
import com.lynx.service.image.LynxImageService;
import com.lynx.service.log.LynxLogService;
import com.lynx.service.http.LynxHttpService;

public class MyApplication extends Application {

    @Override
    public void onCreate() {
        super.onCreate();

        try {
            // 1. 初始化 Lynx Services (Image, Log, Http)
            initLynxService();
            
            // 2. 初始化 Lynx Environment
            initLynxEnv();
        } catch (Exception e) {
            Log.e("LynxDebug", "Application Init Error", e);
        }
    }

    private void initLynxService() {
        // 初始化 Fresco (LynxImageService 需要)
        final PoolFactory factory = new PoolFactory(PoolConfig.newBuilder().build());
        ImagePipelineConfig.Builder builder =
                ImagePipelineConfig.newBuilder(getApplicationContext()).setPoolFactory(factory);
        Fresco.initialize(getApplicationContext(), builder.build());

        // 注册核心服务
        LynxServiceCenter.inst().registerService(LynxImageService.getInstance());
        LynxServiceCenter.inst().registerService(LynxLogService.INSTANCE);
        LynxServiceCenter.inst().registerService(LynxHttpService.INSTANCE);
    }

    private void initLynxEnv() {
        // 尝试手动加载 SO 库
        try {
            System.loadLibrary("lynx");
            Log.d("LynxDebug", "liblynx.so loaded successfully");
        } catch (UnsatisfiedLinkError e) {
            Log.e("LynxDebug", "Failed to load liblynx.so", e);
        }

        // 初始化 LynxEnv
        LynxEnv.inst().init(this, null, null, null);
        
        // 开启调试开关 (可选)
        LynxEnv.inst().enableLynxDebug(true);
    }
}