import React, { useState, useEffect, useRef } from 'react';
// 移除 @lynx-js/react，改用 react-dom 尝试（或者模拟入口）
// import { root } from '@lynx-js/react';

// 模拟 Lynx 的 React 入口
// 如果是真机 Lynx 环境，通常会有全局 lynx 对象
const root = {
  render: (element) => {
    console.log('React App Rendering...');
    // 这里是一个 hack：我们尝试寻找全局的渲染入口
    // 在很多 React on Lynx 实现中，可能只是全局执行
  }
};

const App = () => {
  const [userId, setUserId] = useState('');
  const [roomId, setRoomId] = useState('default');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const wsRef = useRef(null);

  // 连接 WebSocket
  const connect = () => {
    if (!userId) return;
    
    // 模拟器连接宿主机用 10.0.2.2
    const ws = new WebSocket('ws://10.0.2.2:3000');
    
    ws.onopen = () => {
      console.log('Connected');
      ws.send(JSON.stringify({
        type: 'join',
        userId,
        room: roomId,
        timestamp: Date.now()
      }));
      setIsLoggedIn(true);
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      setMessages(prev => [...prev, msg]);
    };

    wsRef.current = ws;
  };

  const sendMessage = () => {
    if (!inputValue.trim() || !wsRef.current) return;
    
    const msg = {
      type: 'message',
      userId,
      room: roomId,
      content: inputValue,
      timestamp: Date.now()
    };
    
    wsRef.current.send(JSON.stringify(msg));
    setInputValue('');
  };

  if (!isLoggedIn) {
    return (
      <view style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
        <text style={{ fontSize: '24px', marginBottom: '20px' }}>Lynx 聊天室</text>
        <input 
          placeholder="用户ID" 
          value={userId}
          onInput={(e) => setUserId(e.target.value)}
          style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}
        />
        <input 
          placeholder="房间号" 
          value={roomId}
          onInput={(e) => setRoomId(e.target.value)}
          style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}
        />
        <view 
          onClick={connect}
          style={{ backgroundColor: '#007AFF', padding: '12px', borderRadius: '4px', alignItems: 'center' }}
        >
          <text style={{ color: 'white' }}>进入聊天</text>
        </view>
      </view>
    );
  }

  return (
    <view style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <view style={{ padding: '15px', borderBottom: '1px solid #eee', backgroundColor: '#f8f8f8' }}>
        <text>房间: {roomId}</text>
        <text style={{ fontSize: '12px', color: '#666' }}>用户: {userId}</text>
      </view>

      {/* Messages */}
      <scroll-view style={{ flex: 1, padding: '10px' }}>
        {messages.map((msg, index) => (
          <view key={index} style={{ 
            marginBottom: '10px', 
            alignSelf: msg.userId === userId ? 'flex-end' : 'flex-start',
            maxWidth: '80%'
          }}>
            <view style={{ 
              backgroundColor: msg.userId === userId ? '#007AFF' : '#E5E5EA',
              padding: '10px',
              borderRadius: '8px'
            }}>
              <text style={{ color: msg.userId === userId ? 'white' : 'black' }}>
                {msg.content || (msg.fileName ? `[文件] ${msg.fileName}` : '')}
              </text>
            </view>
            <text style={{ fontSize: '10px', color: '#999', marginTop: '2px' }}>
              {msg.userId}
            </text>
          </view>
        ))}
      </scroll-view>

      {/* Input */}
      <view style={{ padding: '10px', borderTop: '1px solid #eee', flexDirection: 'row', alignItems: 'center' }}>
        <input 
          value={inputValue}
          onInput={(e) => setInputValue(e.target.value)}
          placeholder="输入消息..."
          style={{ flex: 1, border: '1px solid #ccc', padding: '8px', borderRadius: '4px', marginRight: '10px' }}
        />
        <view 
          onClick={sendMessage}
          style={{ backgroundColor: '#007AFF', padding: '10px', borderRadius: '4px' }}
        >
          <text style={{ color: 'white' }}>发送</text>
        </view>
      </view>
    </view>
  );
};

// 尝试导出 App 组件，如果是某些 Lynx 模板加载器，可能会直接用
// 或者是尝试全局挂载
if (typeof lynx !== 'undefined') {
    console.log('Lynx environment detected');
    // 这里如果没有官方 SDK，我们很难直接触发渲染
    // 但至少我们先保证编译通过
}

// root.render(<App />);
export default App;
