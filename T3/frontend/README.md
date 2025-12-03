# Lynx Hybrid Chat App - Frontend & Server

## 项目结构

```
frontend/
├── package.json          # 项目依赖配置
├── server.js             # Node.js 服务器（WebSocket + HTTP）
├── main.js               # 前端主逻辑（标准 DOM 版本）
├── main.lynx.js          # 前端主逻辑（Lynx 适配版本）
├── chat.lynx             # Lynx 模板文件
└── README.md             # 本文件
```

## 安装和运行

### 1. 安装依赖

```bash
cd frontend
npm install
```

### 2. 启动服务器

```bash
npm run dev
# 或
node server.js
```

服务器将在以下地址启动：
- HTTP 服务: `http://0.0.0.0:3000`
- WebSocket 服务: `ws://0.0.0.0:3000`
- Lynx Bundle: `http://0.0.0.0:3000/main.lynx.bundle`

### 3. 配置 Android App

在 `MainActivity.java` 中，将服务器地址改为你的电脑 IP：

```java
String url = "http://YOUR_IP:3000/main.lynx.bundle";
```

## 功能特性

### 基础功能
- ✅ 用户登录（通过用户ID）
- ✅ 实时消息发送和接收
- ✅ WebSocket 连接管理
- ✅ 聊天记录显示

### 进阶功能
- ✅ 音视频文件发送（通过原生文件选择器）
- ✅ 多人群聊（房间管理）
- ✅ 聊天记录懒加载（向上滑动加载历史）
- ✅ 消息持久化存储（SQLite 数据库）

## API 接口

### WebSocket 消息类型

#### 客户端 -> 服务端

1. **加入房间**
```json
{
  "type": "join",
  "userId": "user123",
  "room": "default",
  "timestamp": 1234567890
}
```

2. **发送消息**
```json
{
  "type": "message",
  "userId": "user123",
  "room": "default",
  "content": "Hello!",
  "timestamp": 1234567890
}
```

3. **发送文件**
```json
{
  "type": "file",
  "userId": "user123",
  "room": "default",
  "fileName": "audio.mp3",
  "mimeType": "audio/mpeg",
  "base64": "...",
  "timestamp": 1234567890
}
```

4. **获取历史消息**
```json
{
  "type": "getHistory",
  "room": "default",
  "limit": 20,
  "before": 123
}
```

5. **创建房间**
```json
{
  "type": "createRoom",
  "roomId": "room_123",
  "roomName": "新房间",
  "timestamp": 1234567890
}
```

#### 服务端 -> 客户端

1. **新消息**
```json
{
  "type": "message",
  "id": 1,
  "userId": "user123",
  "room": "default",
  "content": "Hello!",
  "timestamp": 1234567890
}
```

2. **历史消息**
```json
{
  "type": "history",
  "messages": [...],
  "hasMore": true
}
```

3. **系统消息**
```json
{
  "type": "system",
  "content": "欢迎加入房间",
  "timestamp": 1234567890
}
```

### HTTP API

1. **获取房间列表**
```
GET /api/rooms
```

2. **获取房间消息**
```
GET /api/rooms/:roomId/messages?limit=20&before=123
```

3. **文件上传**
```
POST /api/upload
Content-Type: multipart/form-data
```

## 数据库结构

### messages 表
- `id`: 消息ID（主键）
- `userId`: 用户ID
- `room`: 房间ID
- `type`: 消息类型（message/file）
- `content`: 文本内容
- `fileName`: 文件名
- `mimeType`: MIME类型
- `filePath`: 文件路径
- `timestamp`: 时间戳

### rooms 表
- `id`: 房间ID（主键）
- `name`: 房间名称
- `createdAt`: 创建时间

## 原生桥接方法

通过 `ChatBridge` 模块调用：

1. **getDeviceInfo(callback)**: 获取设备信息
2. **requestMicPermission(callback)**: 请求麦克风权限
3. **requestCameraPermission(callback)**: 请求摄像头权限
4. **pickFile(type, callback)**: 选择文件（audio/video）
5. **showNotification(title, content)**: 显示通知

## 注意事项

1. 确保 Android 设备与服务器在同一网络
2. 修改服务器 IP 地址为实际 IP
3. 首次运行会自动创建 SQLite 数据库文件 `chat.db`
4. 上传的文件会保存在 `uploads/` 目录

