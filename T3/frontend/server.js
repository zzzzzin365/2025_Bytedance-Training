// Node.js 服务器 - 提供 WebSocket 服务和静态文件服务
const express = require('express');
const WebSocket = require('ws');
const http = require('http');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// 配置 multer 用于文件上传
const upload = multer({ dest: 'uploads/' });

// 中间件
app.use(express.json());
app.use(express.static('public'));

// 创建上传目录
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// 初始化数据库
const db = new sqlite3.Database('chat.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Database connected');
    // 创建消息表
    db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        room TEXT NOT NULL,
        type TEXT NOT NULL,
        content TEXT,
        fileName TEXT,
        mimeType TEXT,
        filePath TEXT,
        timestamp INTEGER NOT NULL
      )
    `);
    
    // 创建房间表
    db.run(`
      CREATE TABLE IF NOT EXISTS rooms (
        id TEXT PRIMARY KEY,
        name TEXT,
        createdAt INTEGER
      )
    `);
    
    // 创建索引
    db.run(`CREATE INDEX IF NOT EXISTS idx_room_timestamp ON messages(room, timestamp DESC)`);
  }
});

// 存储 WebSocket 连接
const clients = new Map(); // userId -> WebSocket
const rooms = new Map(); // roomId -> Set of userIds

// WebSocket 连接处理
wss.on('connection', (ws, req) => {
  console.log('New WebSocket connection');
  let userId = null;
  let currentRoom = null;

  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data.toString());
      
      switch (message.type) {
        case 'join':
          userId = message.userId;
          currentRoom = message.room || 'default';
          
          // 存储连接
          clients.set(userId, ws);
          
          // 加入房间
          if (!rooms.has(currentRoom)) {
            rooms.set(currentRoom, new Set());
          }
          rooms.get(currentRoom).add(userId);
          
          // 创建房间记录
          db.run(
            'INSERT OR IGNORE INTO rooms (id, name, createdAt) VALUES (?, ?, ?)',
            [currentRoom, currentRoom, Date.now()]
          );
          
          console.log(`User ${userId} joined room ${currentRoom}`);
          
          // 发送欢迎消息
          ws.send(JSON.stringify({
            type: 'system',
            content: `欢迎 ${userId} 加入房间 ${currentRoom}`,
            timestamp: Date.now()
          }));
          break;

        case 'message':
        case 'file':
          // 保存消息到数据库
          const messageId = await saveMessage({
            userId: message.userId,
            room: message.room || currentRoom,
            type: message.type,
            content: message.content,
            fileName: message.fileName,
            mimeType: message.mimeType,
            timestamp: message.timestamp
          });
          
          // 广播消息到房间
          const room = message.room || currentRoom;
          broadcastToRoom(room, {
            ...message,
            id: messageId
          });
          break;

        case 'getHistory':
          // 加载历史消息
          loadHistoryMessages(ws, message.room, message.limit || 20, message.before);
          break;

        case 'createRoom':
          // 创建房间
          const newRoomId = message.roomId || `room_${Date.now()}`;
          db.run(
            'INSERT OR IGNORE INTO rooms (id, name, createdAt) VALUES (?, ?, ?)',
            [newRoomId, message.roomName || newRoomId, Date.now()]
          );
          ws.send(JSON.stringify({
            type: 'roomCreated',
            roomId: newRoomId,
            timestamp: Date.now()
          }));
          break;
      }
    } catch (error) {
      console.error('Error handling message:', error);
      ws.send(JSON.stringify({
        type: 'error',
        error: error.message
      }));
    }
  });

  ws.on('close', () => {
    console.log(`User ${userId} disconnected`);
    if (userId) {
      clients.delete(userId);
      if (currentRoom && rooms.has(currentRoom)) {
        rooms.get(currentRoom).delete(userId);
      }
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// 保存消息到数据库
function saveMessage(message) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO messages (userId, room, type, content, fileName, mimeType, timestamp) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        message.userId,
        message.room,
        message.type,
        message.content || null,
        message.fileName || null,
        message.mimeType || null,
        message.timestamp
      ],
      function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
}

// 加载历史消息
function loadHistoryMessages(ws, room, limit, before) {
  let query = `SELECT * FROM messages WHERE room = ?`;
  let params = [room];
  
  if (before) {
    query += ` AND id < ?`;
    params.push(before);
  }
  
  query += ` ORDER BY timestamp DESC LIMIT ?`;
  params.push(limit);
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error loading history:', err);
      ws.send(JSON.stringify({
        type: 'history',
        messages: [],
        hasMore: false
      }));
      return;
    }
    
    // 检查是否还有更多消息
    if (rows.length === limit) {
      // 查询是否有更早的消息
      db.get(
        `SELECT COUNT(*) as count FROM messages WHERE room = ? AND id < ?`,
        [room, rows[rows.length - 1].id],
        (err, result) => {
          const hasMore = result && result.count > 0;
          ws.send(JSON.stringify({
            type: 'history',
            messages: rows,
            hasMore: hasMore
          }));
        }
      );
    } else {
      ws.send(JSON.stringify({
        type: 'history',
        messages: rows,
        hasMore: false
      }));
    }
  });
}

// 广播消息到房间
function broadcastToRoom(roomId, message) {
  const roomUsers = rooms.get(roomId);
  if (!roomUsers) return;
  
  const messageStr = JSON.stringify(message);
  roomUsers.forEach(userId => {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });
}

// HTTP 路由 - 文件上传
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  res.json({
    fileName: req.file.originalname,
    filePath: req.file.path,
    mimeType: req.file.mimetype
  });
});

// HTTP 路由 - 获取房间列表
app.get('/api/rooms', (req, res) => {
  db.all('SELECT * FROM rooms ORDER BY createdAt DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// HTTP 路由 - 获取房间消息
app.get('/api/rooms/:roomId/messages', (req, res) => {
  const roomId = req.params.roomId;
  const limit = parseInt(req.query.limit) || 20;
  const before = req.query.before;
  
  let query = `SELECT * FROM messages WHERE room = ?`;
  let params = [roomId];
  
  if (before) {
    query += ` AND id < ?`;
    params.push(before);
  }
  
  query += ` ORDER BY timestamp DESC LIMIT ?`;
  params.push(limit);
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows.reverse()); // 返回正序
  });
});

// 提供 Lynx bundle 文件
app.get('/main.lynx.bundle', (req, res) => {
  // 优先返回 webpack 编译后的 bundle
  const bundlePath = path.join(__dirname, 'dist', 'main.lynx.bundle');
  
  if (fs.existsSync(bundlePath)) {
    res.setHeader('Content-Type', 'application/javascript');
    fs.createReadStream(bundlePath).pipe(res);
  } else {
    // 如果没有编译，尝试返回源码（虽然可能跑不起来）
    const fallbackPath = path.join(__dirname, 'main.lynx.js');
    if (fs.existsSync(fallbackPath)) {
      res.setHeader('Content-Type', 'application/javascript');
      fs.createReadStream(fallbackPath).pipe(res);
    } else {
      res.status(404).send('Bundle not found');
    }
  }
});

// 启动服务器
const PORT = process.env.PORT || 3000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`HTTP Server running on http://0.0.0.0:${PORT}`);
  console.log(`WebSocket Server running on ws://0.0.0.0:${PORT}`);
  console.log(`Lynx bundle available at http://0.0.0.0:${PORT}/main.lynx.bundle`);
});

