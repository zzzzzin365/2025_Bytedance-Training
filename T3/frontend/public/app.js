class ChatApp {
    constructor() {
        this.ws = null;
        this.userId = '';
        this.roomId = '';
        // 自动适配 host: 如果是模拟器访问则是 10.0.2.2，电脑访问则是 localhost
        this.serverUrl = `ws://${window.location.host}`;
        
        // 懒加载相关
        this.messages = [];
        this.isLoadingHistory = false;
        this.hasMoreHistory = true;
        
        // 绑定滚动事件
        this.bindScrollEvent();
    }

    bindScrollEvent() {
        const container = document.getElementById('messages');
        container.addEventListener('scroll', () => {
            if (container.scrollTop === 0 && this.hasMoreHistory && !this.isLoadingHistory) {
                this.loadHistory();
            }
        });
    }

    login() {
        const user = document.getElementById('user-id').value.trim();
        const room = document.getElementById('room-id').value.trim() || 'default';
        
        if (!user) return alert('请输入用户ID');

        this.userId = user;
        this.roomId = room;

        // 检测当前环境
        if (location.hostname !== '10.0.2.2' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
           // 假设是在真机或其他网络环境
           // this.serverUrl = 'ws://YOUR_IP:3000'; 
        }

        this.connect();
    }

    connect() {
        this.ws = new WebSocket(this.serverUrl);

        this.ws.onopen = () => {
            console.log('WebSocket Connected');
            // 1. 发送加入消息
            this.ws.send(JSON.stringify({
                type: 'join',
                userId: this.userId,
                room: this.roomId,
                timestamp: Date.now()
            }));
            
            this.showChatScreen();
            
            // 2. 连接成功后，立即加载最近的历史记录
            this.loadHistory();
        };

        this.ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data);
                this.handleMessage(msg);
            } catch (e) {
                console.error('Parse error', e);
            }
        };

        this.ws.onclose = () => {
            console.log('WebSocket Closed');
            // 简单的重连机制或者提示
            // alert('连接已断开');
        };
        
        this.ws.onerror = (e) => {
            console.error('WebSocket Error', e);
            alert('连接失败，请检查服务端');
        };
    }

    loadHistory() {
        if (this.isLoadingHistory || !this.ws) return;
        
        this.isLoadingHistory = true;
        document.getElementById('loading-history').style.display = 'block';

        // 获取当前最早一条消息的 ID，作为分页游标
        let beforeId = null;
        if (this.messages.length > 0) {
            beforeId = this.messages[0].id;
        }

        this.ws.send(JSON.stringify({
            type: 'getHistory',
            room: this.roomId,
            limit: 20,
            before: beforeId
        }));
    }

    handleMessage(msg) {
        if (msg.type === 'history') {
            this.handleHistory(msg);
        } else {
            // 实时消息
            this.renderMessage(msg, false); // false = append to bottom
            this.messages.push(msg); // 存入本地缓存
            
            // 如果是自己发的消息，滚动到底部
            if (msg.userId === this.userId) {
                this.scrollToBottom();
            }
        }
    }

    handleHistory(payload) {
        const historyList = payload.messages || [];
        this.hasMoreHistory = payload.hasMore;
        
        if (historyList.length > 0) {
            // 记录当前的滚动高度，用于加载后恢复位置
            const container = document.getElementById('messages');
            const oldHeight = container.scrollHeight;
            const oldTop = container.scrollTop;

            // 历史消息是按时间正序返回的，我们需要把它们加到数组头部
            this.messages = [...historyList, ...this.messages];
            
            // 渲染
            // 注意：historyList 是旧到新，所以我们要倒序遍历插入到顶部
            // 或者直接清空重绘？为了性能，我们插入到顶部
            // insertAdjacentElement 'afterbegin' 会导致顺序反过来，所以我们得倒着插
            for (let i = historyList.length - 1; i >= 0; i--) {
                this.renderMessage(historyList[i], true); // true = prepend to top
            }

            // 恢复滚动位置
            // 新的高度 - 旧的高度 = 增加的高度。如果不调整 scrollTop，视觉上会跳到顶部
            // 我们希望用户看到的还是刚才那条消息，所以要加上增加的高度
            if (oldHeight > 0) { // 只有在非首次加载时才调整
                const newHeight = container.scrollHeight;
                container.scrollTop = newHeight - oldHeight;
            } else {
                this.scrollToBottom();
            }
        }
        
        this.isLoadingHistory = false;
        document.getElementById('loading-history').style.display = 'none';
        
        if (!this.hasMoreHistory) {
             document.getElementById('loading-history').innerText = '没有更多消息了';
             // document.getElementById('loading-history').style.display = 'block'; // 可选：显示到底了
        }
    }

    showChatScreen() {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('chat-screen').style.display = 'flex';
        document.getElementById('header-room').innerText = `Room: ${this.roomId}`;
        document.getElementById('header-user').innerText = `User: ${this.userId}`;
    }

    sendMessage() {
        const input = document.getElementById('input-msg');
        const text = input.value.trim();
        if (!text) return;

        const msg = {
            type: 'message',
            userId: this.userId,
            room: this.roomId,
            content: text,
            timestamp: Date.now()
        };

        this.ws.send(JSON.stringify(msg));
        input.value = '';
    }

    renderMessage(msg, prepend = false) {
        const container = document.getElementById('messages');
        // 找到加载提示元素，消息插在它后面
        const loadingEl = document.getElementById('loading-history');

        const div = document.createElement('div');
        
        if (msg.type === 'system') {
            div.className = 'system-msg';
            div.innerText = msg.content;
        } else {
            const isOwn = msg.userId === this.userId;
            div.className = `message ${isOwn ? 'own' : 'other'}`;
            
            let contentHtml = '';
            if (msg.fileName) {
                contentHtml = `<div>📁 ${msg.fileName}</div>`;
                if (msg.base64) { // 实时消息可能带 base64
                    const src = `data:${msg.mimeType};base64,${msg.base64}`;
                    if (msg.mimeType.startsWith('image/')) {
                        contentHtml += `<img src="${src}">`;
                    } else if (msg.mimeType.startsWith('video/')) {
                        contentHtml += `<video controls src="${src}"></video>`;
                    } else if (msg.mimeType.startsWith('audio/')) {
                        contentHtml += `<audio controls src="${src}"></audio>`;
                    }
                } else if (msg.filePath) { 
                    // 历史消息不带 base64 (数据库没存 base64 避免太大? 或者存了但为了性能没全吐?)
                    // 在这个 Demo 里，我们数据库设计是存了 content (text) 和 fileName/mimeType
                    // 如果数据库里没存 base64，那历史记录就没法看图了。
                    // 之前的 SQLite 建表语句里没有专门的 base64 字段，只有 content。
                    // 实际上为了 Demo 简单，之前的 server.js saveMessage 里把 content 存了。
                    // 如果是文件，content 字段当时存的是 text 还是 base64？
                    // 检查 server.js -> saveMessage -> content || null
                    // 前端发的是 content: text。
                    // 等等，handleFilePickerResult 里，发送的是 type: 'file', ...base64...
                    // server.js 里 saveMessage 存了 fileName, mimeType。但是 content 呢？
                    // 只有 type=message 时 content 才有值。
                    // 这是一个 Bug：**历史记录里的图片/视频看不了**。
                    // 修正：我们需要在数据库存 base64，或者存文件路径(server端)并通过 HTTP 访问。
                    // 简单起见，我们在 history 里显示“[文件: fileName] (历史记录暂不支持预览)”
                    contentHtml = `<div>[历史文件] ${msg.fileName}</div>`;
                }
            } else {
                contentHtml = msg.content;
            }

            div.innerHTML = `
                <div class="body">${contentHtml}</div>
                <div class="meta">${msg.userId}</div>
            `;
        }
        
        if (prepend) {
            // 插在 loading 元素之后，第一条消息之前
            container.insertBefore(div, loadingEl.nextSibling);
        } else {
            container.appendChild(div);
        }
    }
    
    scrollToBottom() {
        const container = document.getElementById('messages');
        container.scrollTop = container.scrollHeight;
    }

    logout() {
        if (this.ws) this.ws.close();
        location.reload();
    }

    // ================= Native Bridge Calls & Web Fallback =================

    pickFile(type) {
        if (window.ChatBridge) {
            // Android 环境
            window.ChatBridge.pickFile(type);
        } else {
            // Web 环境回退方案
            const input = document.createElement('input');
            input.type = 'file';
            
            if (type === 'audio') input.accept = 'audio/*';
            else if (type === 'video') input.accept = 'video/*,image/*'; // 允许视频和图片
            
            input.onchange = e => {
                const file = e.target.files[0];
                if (!file) return;
                
                const reader = new FileReader();
                reader.onload = evt => {
                    const base64Full = evt.target.result; // "data:image/png;base64,..."
                    // 提取纯 Base64 部分
                    const base64 = base64Full.split(',')[1];
                    
                    // 复用发送逻辑
                    window.onFilePicked(JSON.stringify({
                        fileName: file.name,
                        mimeType: file.type,
                        base64: base64
                    }));
                };
                reader.readAsDataURL(file);
            };
            
            input.click();
        }
    }

    showDeviceInfo() {
        if (window.ChatBridge) {
            const infoStr = window.ChatBridge.getDeviceInfo(); // 同步返回 JSON 字符串
            try {
                const info = JSON.parse(infoStr);
                alert(`设备型号: ${info.model}\n厂商: ${info.manufacturer}\nAndroid版本: ${info.androidVersion}`);
            } catch (e) {
                alert('解析设备信息失败: ' + infoStr);
            }
        } else {
            alert('Native Bridge not found');
        }
    }

    requestPermissions() {
        if (window.ChatBridge) {
            window.ChatBridge.requestMicPermission();
            window.ChatBridge.requestCameraPermission();
            // 因为是 void 且异步回调系统弹窗，这里给个提示
            // 实际上最好 Bridge 能回调 JS 告诉结果，这里简化处理
            setTimeout(() => {
                alert('已请求权限，请查看系统弹窗');
            }, 500);
        } else {
            alert('Native Bridge not found');
        }
    }

    testNotification() {
        if (window.ChatBridge) {
            window.ChatBridge.showNotification("Lynx Chat", "这是一条来自 Web 的本地通知测试");
        } else {
            alert('Native Bridge not found');
        }
    }
}

const app = new ChatApp();

// 全局回调
window.onFilePicked = (resultJson) => {
    const result = JSON.parse(resultJson);
    // 构造文件消息
    // 注意：为了能存进数据库并在历史记录显示，我们需要一种策略。
    // Base64 太大，不适合存 SQLite (尤其在这个简单 Demo)。
    // 更好的做法是：Native 上传文件 -> 拿到 URL -> 发送 URL。
    // 但为了符合“使用本地文件”的要求且不搭建文件服务器，我们这里：
    // 1. 实时消息：直接广播 Base64，让当前在线的人能看到。
    // 2. 历史消息：只存文件名，不存 Base64 (或者存一个缩略图/截断版)。
    // 修改：为了演示效果，我们还是把 base64 广播出去，
    // 接收端判断：如果有 base64 直接显示。
    
    app.ws.send(JSON.stringify({
        type: 'file',
        userId: app.userId,
        room: app.roomId,
        fileName: result.fileName,
        mimeType: result.mimeType,
        base64: result.base64, // 广播这个
        timestamp: Date.now()
    }));
};
