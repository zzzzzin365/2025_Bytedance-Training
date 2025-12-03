// Lynx Chat App - Main Frontend Code
// 这个文件会被打包成 main.lynx.bundle

const { LynxModule } = require('@lynx/jsbridge');

// WebSocket 连接管理
class WebSocketManager {
  constructor() {
    this.ws = null;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.messageHandlers = [];
    this.userId = null;
    this.currentRoom = 'default'; // 默认房间
  }

  connect(serverUrl, userId) {
    this.userId = userId;
    try {
      this.ws = new WebSocket(serverUrl);
      
      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        // 发送用户加入消息
        this.send({
          type: 'join',
          userId: userId,
          room: this.currentRoom,
          timestamp: Date.now()
        });
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (e) {
          console.error('Error parsing message:', e);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket closed');
        this.attemptReconnect(serverUrl);
      };
    } catch (e) {
      console.error('WebSocket connection error:', e);
    }
  }

  attemptReconnect(serverUrl) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      this.reconnectTimer = setTimeout(() => {
        console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
        this.connect(serverUrl, this.userId);
      }, 3000);
    }
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.error('WebSocket is not connected');
    }
  }

  onMessage(handler) {
    this.messageHandlers.push(handler);
  }

  handleMessage(message) {
    this.messageHandlers.forEach(handler => {
      try {
        handler(message);
      } catch (e) {
        console.error('Error in message handler:', e);
      }
    });
  }

  joinRoom(roomId) {
    this.currentRoom = roomId;
    this.send({
      type: 'join',
      userId: this.userId,
      room: roomId,
      timestamp: Date.now()
    });
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// 聊天应用主类
class ChatApp {
  constructor() {
    this.wsManager = new WebSocketManager();
    this.messages = [];
    this.userId = null;
    this.currentRoom = 'default';
    this.pageSize = 20; // 每页加载的消息数
    this.hasMore = true;
    this.loading = false;
    
    // 绑定原生桥接
    this.bridge = null;
    this.initBridge();
  }

  initBridge() {
    // 获取 ChatBridge 模块
    try {
      if (typeof LynxModule !== 'undefined') {
        this.bridge = LynxModule.getModule('ChatBridge');
      }
    } catch (e) {
      console.error('Failed to get ChatBridge:', e);
    }
  }

  // 初始化应用
  init() {
    this.setupUI();
    this.setupEventListeners();
  }

  setupUI() {
    // 创建用户登录界面
    const loginHTML = `
      <div style="padding: 20px;">
        <h2>聊天应用</h2>
        <input type="text" id="userIdInput" placeholder="输入用户ID" style="width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ccc; border-radius: 4px;" />
        <input type="text" id="roomIdInput" placeholder="输入房间ID（可选，默认：default）" style="width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ccc; border-radius: 4px;" />
        <button id="loginBtn" style="width: 100%; padding: 12px; background: #007AFF; color: white; border: none; border-radius: 4px; font-size: 16px;">进入聊天</button>
      </div>
    `;

    // 创建聊天界面
    const chatHTML = `
      <div style="display: flex; flex-direction: column; height: 100vh;">
        <div id="chatHeader" style="padding: 15px; background: #f5f5f5; border-bottom: 1px solid #ddd; display: none;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div id="roomName" style="font-weight: bold;">房间: default</div>
              <div id="userInfo" style="font-size: 12px; color: #666;">用户: -</div>
            </div>
            <button id="backBtn" style="padding: 8px 15px; background: #ff3b30; color: white; border: none; border-radius: 4px;">退出</button>
          </div>
        </div>
        
        <div id="messagesContainer" style="flex: 1; overflow-y: auto; padding: 10px; background: #fff;">
          <div id="messagesList"></div>
          <div id="loadingMore" style="text-align: center; padding: 10px; display: none; color: #999;">加载中...</div>
        </div>
        
        <div style="padding: 10px; background: #f5f5f5; border-top: 1px solid #ddd;">
          <div style="display: flex; gap: 10px; margin-bottom: 10px;">
            <button id="pickAudioBtn" style="flex: 1; padding: 10px; background: #34c759; color: white; border: none; border-radius: 4px;">音频</button>
            <button id="pickVideoBtn" style="flex: 1; padding: 10px; background: #ff9500; color: white; border: none; border-radius: 4px;">视频</button>
          </div>
          <div style="display: flex; gap: 10px;">
            <input type="text" id="messageInput" placeholder="输入消息..." style="flex: 1; padding: 12px; border: 1px solid #ccc; border-radius: 4px;" />
            <button id="sendBtn" style="padding: 12px 20px; background: #007AFF; color: white; border: none; border-radius: 4px;">发送</button>
          </div>
        </div>
      </div>
    `;

    // 将 HTML 插入到页面
    document.body.innerHTML = loginHTML + chatHTML;
  }

  setupEventListeners() {
    // 登录按钮
    document.getElementById('loginBtn').addEventListener('click', () => {
      const userId = document.getElementById('userIdInput').value.trim();
      const roomId = document.getElementById('roomIdInput').value.trim() || 'default';
      
      if (!userId) {
        alert('请输入用户ID');
        return;
      }

      this.userId = userId;
      this.currentRoom = roomId;
      this.connectToServer();
    });

    // 发送按钮
    document.getElementById('sendBtn').addEventListener('click', () => {
      this.sendMessage();
    });

    // 回车发送
    document.getElementById('messageInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.sendMessage();
      }
    });

    // 退出按钮
    document.getElementById('backBtn').addEventListener('click', () => {
      this.disconnect();
      location.reload();
    });

    // 音频选择
    document.getElementById('pickAudioBtn').addEventListener('click', () => {
      this.pickFile('audio');
    });

    // 视频选择
    document.getElementById('pickVideoBtn').addEventListener('click', () => {
      this.pickFile('video');
    });

    // 滚动加载历史消息
    const messagesContainer = document.getElementById('messagesContainer');
    messagesContainer.addEventListener('scroll', () => {
      if (messagesContainer.scrollTop === 0 && this.hasMore && !this.loading) {
        this.loadMoreMessages();
      }
    });
  }

  connectToServer() {
    // 获取设备 IP（需要从 Android 获取或配置）
    const serverUrl = 'ws://10.0.2.2:3000';
    
    this.wsManager.connect(serverUrl, this.userId);
    this.wsManager.joinRoom(this.currentRoom);
    
    // 监听消息
    this.wsManager.onMessage((message) => {
      this.handleIncomingMessage(message);
    });

    // 显示聊天界面
    document.querySelector('div').style.display = 'none'; // 隐藏登录界面
    document.getElementById('chatHeader').style.display = 'block';
    document.getElementById('roomName').textContent = `房间: ${this.currentRoom}`;
    document.getElementById('userInfo').textContent = `用户: ${this.userId}`;

    // 加载历史消息
    this.loadHistoryMessages();
  }

  sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    
    if (!text) return;

    const message = {
      type: 'message',
      userId: this.userId,
      room: this.currentRoom,
      content: text,
      timestamp: Date.now()
    };

    this.wsManager.send(message);
    input.value = '';
  }

  sendFileMessage(fileData) {
    const message = {
      type: 'file',
      userId: this.userId,
      room: this.currentRoom,
      fileName: fileData.fileName,
      mimeType: fileData.mimeType,
      base64: fileData.base64,
      timestamp: Date.now()
    };

    this.wsManager.send(message);
  }

  handleIncomingMessage(message) {
    if (message.type === 'message' || message.type === 'file') {
      this.messages.push(message);
      this.renderMessage(message);
    } else if (message.type === 'history') {
      // 历史消息
      if (message.messages && message.messages.length > 0) {
        const oldScrollHeight = document.getElementById('messagesContainer').scrollHeight;
        message.messages.reverse().forEach(msg => {
          this.messages.unshift(msg);
          this.renderMessage(msg, true);
        });
        // 保持滚动位置
        setTimeout(() => {
          const newScrollHeight = document.getElementById('messagesContainer').scrollHeight;
          document.getElementById('messagesContainer').scrollTop = newScrollHeight - oldScrollHeight;
        }, 0);
      }
      this.loading = false;
      document.getElementById('loadingMore').style.display = 'none';
      this.hasMore = message.hasMore || false;
    }
  }

  renderMessage(message, prepend = false) {
    const messagesList = document.getElementById('messagesList');
    const isOwn = message.userId === this.userId;
    
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
      margin-bottom: 10px;
      display: flex;
      flex-direction: column;
      align-items: ${isOwn ? 'flex-end' : 'flex-start'};
    `;

    const bubbleDiv = document.createElement('div');
    bubbleDiv.style.cssText = `
      max-width: 70%;
      padding: 10px 15px;
      border-radius: 18px;
      background: ${isOwn ? '#007AFF' : '#e5e5ea'};
      color: ${isOwn ? 'white' : 'black'};
      word-wrap: break-word;
    `;

    if (message.type === 'file') {
      if (message.mimeType.startsWith('audio/')) {
        bubbleDiv.innerHTML = `
          <div style="font-weight: bold; margin-bottom: 5px;">🎵 ${message.fileName}</div>
          <audio controls style="width: 100%;">
            <source src="data:${message.mimeType};base64,${message.base64}" type="${message.mimeType}">
          </audio>
        `;
      } else if (message.mimeType.startsWith('video/')) {
        bubbleDiv.innerHTML = `
          <div style="font-weight: bold; margin-bottom: 5px;">🎬 ${message.fileName}</div>
          <video controls style="max-width: 100%; max-height: 200px;">
            <source src="data:${message.mimeType};base64,${message.base64}" type="${message.mimeType}">
          </video>
        `;
      } else {
        bubbleDiv.textContent = `📎 ${message.fileName}`;
      }
    } else {
      bubbleDiv.textContent = message.content;
    }

    const infoDiv = document.createElement('div');
    infoDiv.style.cssText = `
      font-size: 11px;
      color: #999;
      margin-top: 4px;
      padding: 0 5px;
    `;
    infoDiv.textContent = `${message.userId} • ${new Date(message.timestamp).toLocaleTimeString()}`;

    messageDiv.appendChild(bubbleDiv);
    messageDiv.appendChild(infoDiv);

    if (prepend) {
      messagesList.insertBefore(messageDiv, messagesList.firstChild);
    } else {
      messagesList.appendChild(messageDiv);
      // 滚动到底部
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  }

  async pickFile(type) {
    if (!this.bridge) {
      alert('原生桥接不可用');
      return;
    }

    try {
      this.bridge.pickFile(type, (result) => {
        if (result.error) {
          alert('选择文件失败: ' + result.error);
          return;
        }
        this.sendFileMessage(result);
      });
    } catch (e) {
      console.error('Error picking file:', e);
      alert('选择文件失败');
    }
  }

  async loadHistoryMessages() {
    if (this.loading || !this.hasMore) return;
    
    this.loading = true;
    document.getElementById('loadingMore').style.display = 'block';
    
    // 请求历史消息
    const lastMessageId = this.messages.length > 0 ? this.messages[0].id : null;
    this.wsManager.send({
      type: 'getHistory',
      room: this.currentRoom,
      limit: this.pageSize,
      before: lastMessageId
    });
  }

  loadMoreMessages() {
    this.loadHistoryMessages();
  }

  disconnect() {
    this.wsManager.disconnect();
  }
}

// 初始化应用
const app = new ChatApp();
app.init();

// 导出供 Lynx 使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChatApp;
}

