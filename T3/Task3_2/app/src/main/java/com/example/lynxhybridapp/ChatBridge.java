package com.example.lynxhybridapp;

import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.util.Base64;
import android.util.Log;

import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import android.Manifest;

import org.json.JSONObject;

import java.io.IOException;

public class ChatBridge {

    public static final String NAME = "ChatBridge";
    private static final int REQUEST_CODE_PICK_FILE = 1002;
    
    private Activity activity;
    private static ChatBridge instance;

    public static ChatBridge getInstance() {
        return instance;
    }

    public ChatBridge(Activity activity) {
        this.activity = activity;
        instance = this;
    }

    // 任务1：获取设备信息
    @JavascriptInterface
    public String getDeviceInfo() {
        try {
            JSONObject map = new JSONObject();
            map.put("model", Build.MODEL);
            map.put("manufacturer", Build.MANUFACTURER);
            map.put("androidVersion", Build.VERSION.RELEASE);
            return map.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    // 任务2：获取麦克风权限
    @JavascriptInterface
    public void requestMicPermission() {
        if (ContextCompat.checkSelfPermission(activity, Manifest.permission.RECORD_AUDIO) 
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                    activity,
                    new String[]{Manifest.permission.RECORD_AUDIO},
                    1001
            );
        }
    }

    // 任务3：获取摄像头权限
    @JavascriptInterface
    public void requestCameraPermission() {
        if (ContextCompat.checkSelfPermission(activity, Manifest.permission.CAMERA) 
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                    activity,
                    new String[]{Manifest.permission.CAMERA},
                    1002
            );
        }
    }

    // 任务4：选择文件（音频/视频）
    @JavascriptInterface
    public void pickFile(String type) {
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        if ("audio".equals(type)) {
            intent.setType("audio/*");
        } else if ("video".equals(type)) {
            intent.setType("video/*");
        } else {
            intent.setType("*/*");
        }
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        
        try {
            activity.startActivityForResult(
                Intent.createChooser(intent, "选择文件"),
                REQUEST_CODE_PICK_FILE
            );
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    // 处理文件选择结果（供 Activity 调用）
    public void handleFilePickerResult(int requestCode, Intent data, final MainActivity mainActivity) {
        if (requestCode == REQUEST_CODE_PICK_FILE && data != null) {
            Uri uri = data.getData();
            if (uri != null) {
                new Thread(() -> {
                    try {
                        String path = uri.toString();
                        String fileName = getFileName(uri);
                        String mimeType = getMimeType(uri);
                        String fileContent = readFileAsBase64(uri);
                        
                        JSONObject result = new JSONObject();
                        result.put("uri", path);
                        result.put("fileName", fileName);
                        result.put("mimeType", mimeType);
                        result.put("base64", fileContent);

                        // 回调 JS
                        final String jsonString = result.toString();
                        mainActivity.runOnUiThread(() -> {
                            // 调用前端定义的 window.onFilePicked
                            mainActivity.getWebView().evaluateJavascript(
                                "window.onFilePicked && window.onFilePicked('" + jsonString.replace("'", "\\'") + "')",
                                null
                            );
                        });

                    } catch (Exception e) {
                        Log.e("ChatBridge", "File pick error", e);
                    }
                }).start();
            }
        }
    }

    private String getFileName(Uri uri) {
        String result = null;
        if (uri.getScheme().equals("content")) {
            try (android.database.Cursor cursor = activity.getContentResolver().query(
                    uri, null, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int nameIndex = cursor.getColumnIndex(MediaStore.Images.Media.DISPLAY_NAME);
                    if (nameIndex >= 0) {
                        result = cursor.getString(nameIndex);
                    }
                }
            }
        }
        if (result == null) {
            result = uri.getPath();
            int cut = result.lastIndexOf('/');
            if (cut != -1) {
                result = result.substring(cut + 1);
            }
        }
        return result;
    }

    private String getMimeType(Uri uri) {
        String mimeType = null;
        if (uri.getScheme().equals("content")) {
            mimeType = activity.getContentResolver().getType(uri);
        } else {
            String fileExtension = MimeTypeMap.getFileExtensionFromUrl(uri.toString());
            mimeType = MimeTypeMap.getSingleton().getMimeTypeFromExtension(fileExtension);
        }
        return mimeType != null ? mimeType : "application/octet-stream";
    }

    private String readFileAsBase64(Uri uri) throws IOException {
        try (java.io.InputStream inputStream = activity.getContentResolver().openInputStream(uri)) {
            byte[] buffer = new byte[inputStream.available()];
            int bytesRead = inputStream.read(buffer);
            return Base64.encodeToString(buffer, 0, bytesRead, Base64.NO_WRAP);
        }
    }

    // 任务5：推送 App 消息
    @JavascriptInterface
    public void showNotification(String title, String content) {
        NotificationManager manager = (NotificationManager) activity.getSystemService(Context.NOTIFICATION_SERVICE);
        String channelId = "chat_msg";

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(channelId, "Chat Message", NotificationManager.IMPORTANCE_HIGH);
            manager.createNotificationChannel(channel);
        }

        NotificationCompat.Builder builder = new NotificationCompat.Builder(activity, channelId)
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle(title)
                .setContentText(content)
                .setAutoCancel(true);

        manager.notify((int) System.currentTimeMillis(), builder.build());
    }
}
