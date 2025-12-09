# T4 项目学习笔记：Koa 框架

---

## 1. 核心概念：Context (ctx)

**定义**：`ctx` 是 Koa 框架中最重要的对象（上下文），它贯穿了每一次请求的始终。

**比喻**：
想象一次“餐厅点餐”的过程：
- **没有 ctx 时**：你需要左手拿“点菜单”(Request)，右手拿“空盘子”(Response)，很麻烦。
- **有了 ctx 后**：Koa 给你发了一个**智能托盘**，里面既有点菜单，也有空盘子，还有笔和纸。你只需要操作这个托盘，就能完成所有事情。

**代码体现**：
在 `T4/app.js` 和 `T4/routes/todos.js` 中，每个路由处理函数都接收 `ctx` 作为参数。

```javascript
// T4/routes/todos.js
router.get('/', async (ctx) => {
  // 1. 想给用户发数据？直接赋值给 ctx.body
  // 相当于把菜放到托盘上，Koa 会自动端给客人
  ctx.body = todos;
});

router.post('/', async (ctx) => {
  // 2. 想看用户填了什么？去 ctx.request.body 找
  // 相当于拿起托盘里的点菜单看一看
  const { title } = ctx.request.body;
});
```

---

## 2. 掌握 Koa 框架基础

### 2.1 创建 Koa 实例
**知识点**：`new Koa()` 是整个应用的起点。
**项目体现**：
- 文件：`T4/app.js`
```javascript
const Koa = require('koa');
const app = new Koa(); // 创建了一个应用实例，相当于开了家“餐厅”
```

### 2.2 启动服务器
**知识点**：`app.listen()` 让服务器开始监听端口，等待用户访问。
**项目体现**：
- 文件：`T4/app.js`
```javascript
const PORT = 3000;
app.listen(PORT, () => {
  // 餐厅开门了，挂出招牌
  console.log(`Server is running...`);
});
```

### 2.3 使用中间件 (Middleware)
**知识点**：`app.use()` 用来注册中间件。中间件就像是工厂流水线上的一个个“加工站”，每个请求都会经过它们。
**项目体现**：
- 文件：`T4/app.js`
```javascript
// 注册了一个“错误处理”中间件
app.use(async (ctx, next) => {
  try {
    await next(); // 先让后面的工序处理
  } catch (err) {
    // 如果后面出错了，我来兜底
    console.error('Server Error:', err);
  }
});
```

---

## 3. 学会使用核心中间件：koa-bodyparser

**知识点**：原生 Node.js 读取 POST 数据很难（是一块块数据流）。`koa-bodyparser` 帮我们把这些碎片拼好，变成可以直接用的 JSON 对象。
**项目体现**：
- 文件：`T4/app.js` (注册)
```javascript
const bodyParser = require('koa-bodyparser');
app.use(bodyParser()); // 只要加这一行，它就会自动解析 POST 请求的数据
```
- 文件：`T4/routes/todos.js` (使用)
```javascript
// 在路由里直接就能拿到了，不需要自己去拼字符串
const { title } = ctx.request.body; 
```

---

## 4. 理解 Koa 路由 (koa-router)

**知识点**：路由就是“指路牌”。根据用户访问的 URL (`/api/todos`) 和方法 (`GET`, `POST`)，把请求分发给不同的函数去处理。
**项目体现**：
- 文件：`T4/routes/todos.js`
```javascript
const router = new Router({ prefix: '/api/todos' }); // 设置统一前缀

// GET 请求：查
router.get('/', async (ctx) => { ... });

// POST 请求：增 / 改
router.post('/', async (ctx) => { ... });   // 新增
router.post('/:id', async (ctx) => { ... }); // 修改 (带 id 参数)
```

---

## 5. 实践数据持久化 (fs 模块)

**知识点**：`fs` (File System) 是 Node.js 的**内置模块**。只要想读写电脑硬盘上的文件，必须用它。
**项目体现**：
- 文件：`T4/services/todoService.js`
- **目的**：为了让服务器重启后，刚才添加的任务还在（不丢失）。我们将数据存在了 `data/todos.json` 文件里。

```javascript
const fs = require('fs');

// 读数据：从硬盘读取文件 -> 转成 JS 对象
function readTodos() {
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

// 写数据：JS 对象 -> 转成字符串 -> 写入硬盘
function writeTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos));
}
```

---

## 6. 培养工程化思维

**知识点**：不要把所有代码写在一个文件里（面条代码）。要分层，各司其职。
**项目体现**：本项目的文件夹结构清晰，职责分明。

*   **`app.js` (入口)**：
    *   负责组装（像 CEO）。
    *   它不关心具体的业务逻辑，只负责引入中间件、路由，然后启动服务器。
*   **`routes/` (路由层)**：
    *   负责接待（像前台/接待员）。
    *   接收用户的请求 (`GET /todos`)，检查参数对不对，然后指挥 Service 层干活。
*   **`services/` (服务层)**：
    *   负责干活（像大厨）。
    *   真正的逻辑在这里：生成 ID、增删改查数组、调用 fs 存文件。
    *   它不关心是 Web 请求还是命令行调用的，只负责处理数据。
*   **`data/` (数据层)**：
    *   负责仓库。
    *   存放 `todos.json` 文件。

这种结构的好处是：**改哪里都不乱**。
*   想改数据库存储方式？只改 `services/`。
*   想改 API 路径？只改 `routes/`。
*   想加新的全局功能（比如鉴权）？在 `app.js` 加中间件。

