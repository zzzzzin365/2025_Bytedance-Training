const Router = require('koa-router');
const todoService = require('../services/todoService');

const router = new Router({
  prefix: '/api/todos'
});

/**
 * GET /api/todos
 * 获取所有 Todo 任务
 */
router.get('/', async (ctx) => {
  const todos = todoService.getAllTodos();
  ctx.body = todos;
});

/**
 * POST /api/todos
 * 创建新的 Todo 任务
 */
router.post('/', async (ctx) => {
  const { title, completed } = ctx.request.body;
  
  // 验证 title 是否存在
  if (!title || typeof title !== 'string' || title.trim() === '') {
    ctx.status = 400;
    ctx.body = { error: 'Title is required and must be a non-empty string' };
    return;
  }
  
  const newTodo = todoService.createTodo(
    title.trim(),
    completed === true ? true : false
  );
  
  ctx.status = 201;
  ctx.body = newTodo;
});

/**
 * POST /api/todos/:id
 * 根据 ID 更新 Todo 任务
 */
router.post('/:id', async (ctx) => {
  const { id } = ctx.params;
  const { title, completed } = ctx.request.body;
  
  // 构建更新对象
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

/**
 * GET /api/todos/:id
 * 根据 ID 删除 Todo 任务
 */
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

