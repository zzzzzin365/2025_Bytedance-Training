// 引入依赖库
// require: [JS内置函数(Node.js)] 用于引入模块，这里引入了 koa 框架
const Koa = require('koa');

// require: [JS内置函数(Node.js)] 引入 koa-bodyparser 中间件，用于解析请求体
const bodyParser = require('koa-bodyparser');

// require: [JS内置函数(Node.js)] 引入【自定义】的路由文件
const todosRouter = require('./routes/todos');

// 创建 Koa 应用实例
// new Koa(): [Koa内置函数] 创建一个新的 Koa 应用程序对象，赋值给 app 变量
const app = new Koa();

// 端口配置
// process.env: [JS内置对象(Node.js)] 包含当前环境的变量信息
// || : [JS内置运算符] 逻辑或运算符，如果前面的值为假(undefined等)，则使用后面的值(3000)
const PORT = process.env.PORT || 3000;

// ❤️ ❤️ 错误处理中间件
// app.use: [Koa内置函数] 用于注册中间件，中间件是处理请求的核心函数
// async/await: [JS内置语法] 用于处理异步操作，async 声明异步函数，await 等待异步结果
// async 作用: 告诉 JS 引擎这个函数内部可能会有耗时操作(如网络请求、数据库读写)，允许使用 await 暂停等待结果，而不会阻塞主线程
// ctx: [Koa内置对象] Context 上下文对象，封装了 request 和 response
// next: [Koa内置函数] 调用下一个中间件
app.use(async (ctx, next) => {
  try {
    // await next(): [Koa内置机制] 暂停当前中间件，先去执行下一个中间件，等后面都执行完了再回来
    // await 作用: 必须在 async 函数内使用。这里表示 ❤️【"暂停并等待" next() 执行完毕】，再继续往下执行 catch
    await next();
  } catch (err) {
    // console.error: [JS内置函数] 在控制台打印错误信息
    console.error('Server Error:', err);
    
    // ctx.status: [Koa内置属性] 设置 HTTP 响应状态码
    ctx.status = err.status || 500;
    
    // ctx.body: [Koa内置属性] 设置响应体内容，会自动转换为 JSON
    ctx.body = {
      error: err.message || 'Internal Server Error'
    };
  }
});

// ❤️ ❤️  请求日志中间件
// async 作用: 声明这是一个异步中间件函数，因为内部使用了 await next() 来等待后续操作完成
app.use(async (ctx, next) => {
  // Date.now(): [JS内置函数] 获取当前时间戳（毫秒）
  const start = Date.now();
  
  // 等待后续中间件执行完毕
  // await 作用: 暂停这里，先让请求去后面的路由处理（比如去查数据库），等它们都搞定返回了，再继续执行下面计算时间的步骤
  await next();
  
  // 计算处理请求花费的时间
  const ms = Date.now() - start;
  
  // console.log: [JS内置函数] 在控制台打印日志信息
  // `${}`: [JS内置语法] 模板字符串，用于拼接变量
  // ctx.method: [Koa内置属性] 获取请求方法 (如 GET, POST)
  // ctx.url: [Koa内置属性] 获取请求 URL 地址
  console.log(`${ctx.method} ${ctx.url} - ${ctx.status} - ${ms}ms`);
});

// ❤️ ❤️  解析 JSON 请求体
// bodyParser(): [第三方库koa-bodyparser的中间件函数] 调用它返回一个中间件，用来把 POST 请求中的 JSON 数据解析到 ctx.request.body 中
app.use(bodyParser());

// 注册路由
// .routes(): [第三方库Koa-router的内置函数] 返回路由中间件，用于处理匹配的 URL
app.use(todosRouter.routes());
// .allowedMethods(): [一样是Koa-router库的内置函数] 处理不允许的方法（如用 POST 访问只定义了 GET 的接口）
app.use(todosRouter.allowedMethods());

// 处理 404 (如果前面的路由都没匹配上，就会执行到这里)
// async 作用: 即使这个函数里没有耗时操作，Koa 中间件通常也推荐写成 async 格式，保持统一规范，且它返回的是一个 Promise
app.use(async (ctx) => {
  ctx.status = 404;
  ctx.body = { error: 'Not Found' };
});

// 启动服务器
// app.listen: [Koa内置函数] 启动 HTTP 服务器并在指定端口监听
// () => { ... }: [JS内置语法] 箭头函数，作为回调函数，当服务器启动成功后执行
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 Todo API available at http://localhost:${PORT}/api/todos`);
});
