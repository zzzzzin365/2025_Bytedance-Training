# Koa Todo List API

#### 一、作业目标

1. **掌握 Koa 框架基础**：创建 Koa 实例、启动服务器、使用中间件。
    
2. **学会使用核心中间件**：`koa-bodyparser` 用于解析 JSON 请求体。
	！【洋葱模型】

	“服务器的快递拆包小哥。”
	客户端发过来的 POST 数据，本来是一个“包装好的原始数据流（stream）”，你是读不懂的。
	
	 koa-bodyparser 可以：
    ✔ 自动帮你把 body 拆开
    ✔ 如果是 JSON → 转成 JavaScript 对象
    ✔ 如果是表单 → 转成 key-value
    ✔ 结果放进 ctx.request.body 给你直接
	
3. **理解 Koa 路由**：使用 `koa-router` 处理不同的 API 端点（GET, POST, PUT, DELETE）。
    
4. **实践数据持久化**：使用文件系统（`fs` 模块）将 Todo 列表数据保存到本地 JSON 文件中，实现重启服务器后数据不丢失。
	
    `Node 内置模块`,**想让 Node.js 操作“磁盘上的文件”，都要用 fs。**
    
5. **培养工程化思维**：简单的代码结构组织。

---

#### 二、技术栈要求

- **核心框架**：`koa`
    
- **路由**：`koa-router`
    
- **请求体解析**：`koa-bodyparser`
    
- **数据存储**：`fs` (文件系统模块，Node.js 内置,用于数据持久化)

---

#### 三、功能需求

实现一个简单的 Todo List API，支持以下功能，并将所有数据保存在一个名为 `todos.json` 的文件中。

1. **`GET /api/todos`**
    
    1. **功能**：获取所有的 Todo 任务。
        
    2. **响应**：返回一个包含所有 Todo 对象的 JSON 数组。
        
2. **`POST /api/todos`**
    
    1. **功能**：创建一个新的 Todo 任务。
        
    2. **请求体**：客户端需要发送一个 JSON 对象，包含 `title` (任务标题，字符串，必填) 和 `completed` (是否完成，布尔值，可选，默认为 `false`)。
        
    3. **响应**：返回创建成功的 Todo 对象（包含自动生成的 `id` 和 `createdAt` 时间戳），状态码为 `201 Created`。
        
3. **`POST /api/todos/:id`**
    
    1. **功能**：根据 ID 更新一个已存在的 Todo 任务。
        
    2. **URL 参数**：`id` 为任务的唯一标识。
        
    3. **请求体**：客户端发送一个 JSON 对象，可以包含 `title` 和 / 或 `completed` 字段。
        
    4. **响应**：返回更新后的 Todo 对象；如果未找到任务，返回 `404 Not Found`。
        
4. **`GET /api/todos/:id`**
    
    1. **功能**：根据 ID 删除一个 Todo 任务。
        
    2. **URL 参数**：`id` 为任务的唯一标识。
        
    3. **响应**：删除成功返回 `204 No Content`；如果未找到任务，返回 `404 Not Found`。

---

#### 四、学习实例

##### 1. 创建 Koa 应用并启动服务器 (`app.js`)

```javascript
const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const todosRouter = require('./routes/todos');

// 创建 Koa 应用实例
const app = new Koa();
---
##### 2.核心中间件`koa-bodyparser`的使用

use() 是 Koa 的核心方法，用于注册中间件（Middleware）。
中间件是按顺序执行的函数（执行顺序：洋葱模型），每个请求都会依次经过这些中间件。
为什么需要：原始请求体是二进制流，需要解析成 JavaScript 对象才能使用

· 中间件函数的标准格式：
async (ctx, next) => {  
  ...  // 请求处理前的逻辑
 await next();  // next():调用下一个中间件  
  ... // 请求处理后的逻辑 
 }

// 放在最前面的全局错误处理中间件
app.use(async (ctx, next) => {
  try {
    await next();
    // 确保本函数 await 等待 next( )后续 所有中间件执行完毕，如果其中有错误，会直接跳到 catch 块
  } catch (err) {
    console.error('Server Error:', err);
    ctx.status = err.status || 500;
    ctx.body = { error: err.message || 'Internal Server Error' };
  }
});

```
**为什么要放在最前面？**
   - 错误处理中间件必须放在所有其他中间件之前，这样才能捕获后续所有中间件和路由处理函数中抛出的错误
   - Koa 的中间件执行顺序是从上到下，错误会向上"冒泡"，只有最外层的 try-catch 才能捕获到

**‼ 错误处理流程示例：**
   ```
eg.客户端发送 GET /api/todos 请求：

【进入阶段 - 从外到内】
1. 错误处理中间件（第26行）
   ↓ await next()
2. 日志中间件（第47行）
   ↓ await next()
3. bodyParser 中间件
   ↓ await next()
4. 路由中间件（todosRouter.routes()）
   ↓ 执行路由处理函数
5. 404 处理（如果路由匹配成功，不会执行到这里）

【返回阶段 - 从内到外】
5. 路由处理完成，返回
   ↑
4. 路由中间件继续执行 await next() 之后的代码
   ↑
3. bodyParser 继续执行
   ↑
2. 日志中间件执行 await next() 之后的代码（计算时间、打印日志）
   ↑
1. 错误处理中间件继续执行（如果没有错误，跳过 catch）

   ```
**`err.status || 500` 的作用：**
   - 如果错误对象有 `status` 属性（如 `ctx.throw(404, 'Not Found')` 会设置 `err.status = 404`），就使用它
   - 否则默认使用 500（服务器内部错误）

```javascript
// 请求日志中间件
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`${ctx.method} ${ctx.url} - ${ctx.status} - ${ms}ms`);
});

// 解析 JSON 请求体（koa-bodyparser 中间件）
app.use(bodyParser());

// 注册路由
app.use(todosRouter.routes());
app.use(todosRouter.allowedMethods());

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

** 执行顺序（洋葱模型）**

请求进入
  ↓
app.use(错误处理中间件) ← 最外层
  ↓
app.use(日志中间件)
  ↓
app.use(bodyParser()) ← 解析请求体
  ↓
app.use(todosRouter.routes()) ← 匹配路由并处理
  ↓
app.use(todosRouter.allowedMethods()) ← 检查方法是否允许
  ↓
app.use(404处理) ← 如果都没匹配，返回404
  ↓
响应返回（按相反顺序返回）

---
##### 3. 定义路由处理 (`routes/todos.js`)

const Router = require('koa-router');
const todoService = require('../services/todoService');

// 创建路由实例，设置前缀
const router = new Router({
  prefix: '/api/todos'
});

// GET /api/todos - 获取所有 Todo
router.get('/', async (ctx) => {
  const todos = todoService.getAllTodos();
  ctx.body = todos;
});

// POST /api/todos - 创建新 Todo
router.post('/', async (ctx) => {
  const { title, completed } = ctx.request.body;
  
  // 验证 title
  if (!title || typeof title !== 'string' || title.trim() === '') {
    ctx.status = 400;
    ctx.body = { error: 'Title is required and must be a non-empty string' };
    return;
  }
  
  const newTodo = todoService.createTodo(title.trim(), completed === true ? true : false);
  ctx.status = 201;
  ctx.body = newTodo;
});

// POST /api/todos/:id - 更新 Todo
router.post('/:id', async (ctx) => {
  const { id } = ctx.params;
  const { title, completed } = ctx.request.body;
  
  const updates = {};
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      ctx.status = 400;
      ctx.body = { error: 'Title must be a non-empty string' };
      return;
    }
    updates.title = title.trim();
  }
  if (completed !== undefined) {
    updates.completed = completed === true;
  }
  
  const updatedTodo = todoService.updateTodo(id, updates);
  if (!updatedTodo) {
    ctx.status = 404;
    ctx.body = { error: 'Todo not found' };
    return;
  }
  
  ctx.body = updatedTodo;
});

// GET /api/todos/:id - 删除 Todo
router.get('/:id', async (ctx) => {
  const { id } = ctx.params;
  const deleted = todoService.deleteTodo(id);
  
  if (!deleted) {
    ctx.status = 404;
    ctx.body = { error: 'Todo not found' };
    return;
  }
  
  ctx.status = 204;
  ctx.body = null;
});

module.exports = router;

---
##### 3. 数据持久化服务 (`services/todoService.js`)

const fs = require('fs');
const path = require('path');

// 数据文件路径
const DATA_FILE = path.join(__dirname, '../data/todos.json');

// 读取所有 Todo
function readTodos() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return []; // 文件不存在时返回空数组
  }
}

// 写入 Todo 到文件
function writeTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf-8');
}

// 生成唯一 ID
function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 5);
}

// 获取所有 Todo
function getAllTodos() {
  return readTodos();
}

// 创建新 Todo
function createTodo(title, completed = false) {
  const todos = readTodos();
  const newTodo = {
    id: generateId(),
    title: title,
    completed: completed,
    createdAt: new Date().toISOString()
  };
  todos.push(newTodo);
  writeTodos(todos);
  return newTodo;
}

// 更新 Todo
function updateTodo(id, updates) {
  const todos = readTodos();
  const index = todos.findIndex(todo => todo.id === id);
  
  if (index === -1) {
    return null;
  }
  
  if (updates.title !== undefined) {
    todos[index].title = updates.title;
  }
  if (updates.completed !== undefined) {
    todos[index].completed = updates.completed;
  }
  
  writeTodos(todos);
  return todos[index];
}

// 删除 Todo
function deleteTodo(id) {
  const todos = readTodos();
  const index = todos.findIndex(todo => todo.id === id);
  
  if (index === -1) {
    return false;
  }
  
  todos.splice(index, 1);
  writeTodos(todos);
  return true;
}

module.exports = {
  getAllTodos,
  createTodo,
  updateTodo,
  deleteTodo
};
```

**关键要点：**
- ✅ **Koa 基础**：使用 `new Koa()` 创建应用，`app.use()` 注册中间件，`app.listen()` 启动服务器
- ✅ **中间件使用**：`koa-bodyparser` 自动解析 JSON 请求体到 `ctx.request.body`
- ✅ **路由处理**：使用 `koa-router` 的 `router.get()`、`router.post()` 定义路由，通过 `ctx.params` 获取 URL 参数
- ✅ **数据持久化**：使用 `fs.readFileSync()` 和 `fs.writeFileSync()` 读写 JSON 文件，实现数据持久化

---

## 技术栈

- **核心框架**: Koa
- **路由**: koa-router
- **请求体解析**: koa-bodyparser
- **数据存储**: fs (文件系统，数据保存在 `data/todos.json`)

```
T4/
├── app.js                 # 主入口文件
├── package.json           # 项目配置
├── README.md              # 项目说明
├── routes/
│   └── todos.js           # Todo 路由定义
├── services/
│   └── todoService.js     # 数据持久化服务
└── data/
    └── todos.json         # 数据存储文件
```

## 测试示例

使用 curl 测试 API：

```bash
# 获取所有 Todo
curl http://localhost:3000/api/todos

# 创建新 Todo
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "学习 Koa", "completed": false}'

# 更新 Todo (将 :id 替换为实际 ID)
curl -X POST http://localhost:3000/api/todos/:id \
  -H "Content-Type: application/json" \
  -d '{"title": "更新标题", "completed": true}'

# 删除 Todo (将 :id 替换为实际 ID)
curl http://localhost:3000/api/todos/:id
```

