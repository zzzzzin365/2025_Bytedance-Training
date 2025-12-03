package com.example.lynxhybridapp;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ActivityCompat;
import android.Manifest;
import android.app.Activity;

import com.lynx.jsbridge.LynxMethod;
import com.lynx.jsbridge.LynxModule;
import com.lynx.tasm.behavior.LynxContext;
import com.lynx.react.bridge.Callback;
import com.lynx.react.bridge.JavaOnlyMap;

public class ChatBridge extends LynxModule {

    public static final String NAME = "ChatBridge"; // 前端引用的名字

    public ChatBridge(LynxContext context) {
        super(context);
    }

    // 任务1：获取设备信息
    @LynxMethod
    public void getDeviceInfo(Callback callback) {
        // 获取手机型号
        String model = Build.MODEL;
        String manufacturer = Build.MANUFACTURER;

        // 封装数据回传给 JS
        JavaOnlyMap map = new JavaOnlyMap();
        map.putString("model", model);
        map.putString("manufacturer", manufacturer);

        // 调用回调，把数据发回前端
        // SUCCESS 代码通常是 0
        callback.invoke(map);
    }

    // 任务2：获取麦克风权限
    @LynxMethod
    public void requestMicPermission() {
        Context context = mContext;
        if (context instanceof Activity) {
            ActivityCompat.requestPermissions(
                    (Activity) context,
                    new String[]{Manifest.permission.RECORD_AUDIO},
                    1001
            );
        }
    }

    // 任务3：推送 App 消息 (本地通知)
    @LynxMethod
    public void showNotification(String title, String content) {
        Context context = mContext;
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        String channelId = "chat_msg";

        // Android 8.0+ 需要渠道
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(channelId, "Chat Message", NotificationManager.IMPORTANCE_HIGH);
            manager.createNotificationChannel(channel);
        }

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
                .setSmallIcon(android.R.drawable.ic_dialog_info) // 设置图标
                .setContentTitle(title)
                .setContentText(content)
                .setAutoCancel(true);

        manager.notify(1, builder.build());
    }
}