const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const todosRouter = require('./routes/todos');

// 创建 Koa 应用实例
const app = new Koa();

// 端口配置
const PORT = process.env.PORT || 3000;

// 错误处理中间件
app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    console.error('Server Error:', err);
    ctx.status = err.status || 500;
    ctx.body = {
      error: err.message || 'Internal Server Error'
    };
  }
});

// 请求日志中间件
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`${ctx.method} ${ctx.url} - ${ctx.status} - ${ms}ms`);
});

// 解析 JSON 请求体
app.use(bodyParser());

// 注册路由
app.use(todosRouter.routes());
app.use(todosRouter.allowedMethods());

// 处理 404
app.use(async (ctx) => {
  ctx.status = 404;
  ctx.body = { error: 'Not Found' };
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 Todo API available at http://localhost:${PORT}/api/todos`);
});

