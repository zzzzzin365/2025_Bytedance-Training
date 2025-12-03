# 快速启动指南

## 前置要求

- Node.js (v14+)
- Android Studio
- Android 设备或模拟器
- 确保 Android 设备与开发电脑在同一局域网

## 步骤 1: 启动服务端

```bash
cd frontend
npm install
node server.js
```

服务端将在 `http://0.0.0.0:3000` 启动

## 步骤 2: 获取电脑 IP 地址

**Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**
```bash
ipconfig
```

找到局域网 IP，例如：`192.168.0.101`

## 步骤 3: 配置 Android App

编辑 `Task3_2/app/src/main/java/com/example/lynxhybridapp/MainActivity.java`：

```java
// 第 47 行，修改为你的 IP
String url = "http://YOUR_IP:3000/main.lynx.bundle";
```

例如：
```java
String url = "http://192.168.0.101:3000/main.lynx.bundle";
```

## 步骤 4: 编译并运行 Android App

1. 在 Android Studio 中打开 `Task3_2` 项目
2. 连接 Android 设备或启动模拟器
3. 点击运行按钮

## 步骤 5: 使用应用

1. 打开应用后，输入用户 ID（任意字符串，如 "user1"）
2. 输入房间 ID（可选，默认为 "default"）
3. 点击"进入聊天"
4. 开始聊天！

## 测试功能

### 发送文本消息
- 在输入框输入消息，点击"发送"或按回车

### 发送音频/视频
- 点击"音频"或"视频"按钮
- 选择文件后自动发送

### 多人群聊
- 多个设备使用相同的房间 ID 即可群聊
- 或创建新房间进行私聊

### 查看历史消息
- 向上滑动消息列表即可加载历史消息

## 常见问题

### 1. 无法连接服务器
- 检查服务端是否启动
- 检查 IP 地址是否正确
- 检查防火墙设置
- 确保设备在同一网络

### 2. 文件选择失败
- 检查是否授予了存储权限
- 查看 Logcat 日志

### 3. 消息不显示
- 检查 WebSocket 连接状态
- 查看服务端控制台日志

## 调试

### 查看服务端日志
服务端控制台会显示：
- WebSocket 连接/断开
- 消息接收和广播
- 数据库操作

### 查看 Android 日志
在 Android Studio 的 Logcat 中查看：
- WebSocket 连接状态
- ChatBridge 调用
- 错误信息

## 下一步

查看 `PROJECT_SUMMARY.md` 了解完整功能列表和 API 文档。

