// require: [JS内置函数(Node.js)] 引入 koa-router 库，用于处理路由（URL路径分发）
const Router = require('koa-router');

// require: [JS内置函数(Node.js)] 引入自定义的 todoService，用于处理具体的数据逻辑
const todoService = require('../services/todoService');

// 创建路由实例
// new Router(): [第三方库函数(koa-router)] 创建一个新的路由对象
// prefix: 设置路由前缀，所有这个路由文件里的路径都会加上 /api/todos
const router = new Router({
  prefix: '/api/todos'
});

/**
 * GET /api/todos
 * 获取所有 Todo 任务
 */
// router.get: [第三方库函数(koa-router)] 定义一个处理 HTTP GET 请求的路由
// async (ctx): [JS内置语法] 异步处理函数，ctx 是 Koa 的上下文对象
// async 作用: 声明这个路由处理函数是异步的。虽然目前 getAllTodos 是同步的，但如果未来它变成查数据库(需要等待)，我们只需要加个 await 即可，Koa 框架要求路由处理最好都是 async 的。
router.get('/', async (ctx) => {
  // todoService.getAllTodos(): [自定义函数] 调用 service 层的方法获取所有数据
  const todos = todoService.getAllTodos();
  
  // ctx.body: [Koa内置属性] 设置响应内容，Koa 会自动将其转换为 JSON 格式返回给客户端
  ctx.body = todos;
});

/**
 * POST /api/todos
 * 创建新的 Todo 任务
 */
// router.post: [第三方库函数(koa-router)] 定义一个处理 HTTP POST 请求的路由
// async 作用: 声明为异步函数，因为网络请求处理通常涉及等待（如等待数据库写入），这里虽然是写入本地文件（同步），但保持 async 是好习惯
router.post('/', async (ctx) => {
  // const { ... } = ... : [JS内置语法] 解构赋值，从对象中提取属性
  // ctx.request.body: [第三方库属性(koa-bodyparser)] 获取 POST 请求中发送的数据体
  const { title, completed } = ctx.request.body;
  
  // 验证 title 是否存在
  // typeof: [JS内置操作符] 检查变量的数据类型
  // trim(): [JS内置函数(String)] 去除字符串两端的空格
  if (!title || typeof title !== 'string' || title.trim() === '') {
    // ctx.status: [Koa内置属性] 设置 HTTP 响应状态码 (400 表示请求参数错误)
    ctx.status = 400;
    ctx.body = { error: 'Title is required and must be a non-empty string' };
    return; // 结束函数执行
  }
  
  // todoService.createTodo: [自定义函数] 调用 service 层创建新任务
  const newTodo = todoService.createTodo(
    title.trim(),
    // 三元运算符 (condition ? trueVal : falseVal): [JS内置语法] 如果 completed 是 true 则用 true，否则用 false
    completed === true ? true : false
  );
  
  // 201 Created: 表示资源创建成功
  ctx.status = 201;
  ctx.body = newTodo;
});

/**
 * POST /api/todos/:id
 * 根据 ID 更新 Todo 任务
 * :id 是路由参数，表示 URL 中的动态部分
 */
// async 作用: 声明为异步函数。在真实项目中，更新数据通常需要连接数据库，那是一个耗时操作，必须用 async/await 来等待结果。
router.post('/:id', async (ctx) => {
  // ctx.params: [第三方库属性(koa-router)] 获取 URL 中的路由参数 (即 :id 对应的值)
  const { id } = ctx.params;
  const { title, completed } = ctx.request.body;
  
  // 构建更新对象
  const updates = {};
  
  // undefined: [JS内置关键字] 检查是否传递了 title 字段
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
  
  // todoService.updateTodo: [自定义函数] 调用 service 层更新任务
  const updatedTodo = todoService.updateTodo(id, updates);
  
  // !updatedTodo: [JS内置运算符] 如果 updatedTodo 是 null 或 false (即没找到任务)，则条件成立
  if (!updatedTodo) {
    ctx.status = 404; // 404 Not Found
    ctx.body = { error: 'Todo not found' };
    return;
  }
  
  ctx.body = updatedTodo;
});

/**
 * GET /api/todos/:id
 * 根据 ID 删除 Todo 任务
 * (注意：通常删除用 DELETE 方法，这里为了演示方便可能用了 GET)
 */
// async 作用: 声明为异步函数，理由同上，为了支持未来可能的异步数据库操作，同时符合 Koa 中间件规范
router.get('/:id', async (ctx) => {
  const { id } = ctx.params;
  
  // todoService.deleteTodo: [自定义函数] 调用 service 层删除任务
  const deleted = todoService.deleteTodo(id);
  
  if (!deleted) {
    ctx.status = 404;
    ctx.body = { error: 'Todo not found' };
    return;
  }
  
  // 204 No Content: 表示处理成功但不需要返回内容
  ctx.status = 204;
  ctx.body = null;
});

// module.exports: [JS内置对象(Node.js)] 导出路由实例，供 app.js 使用
module.exports = router;
