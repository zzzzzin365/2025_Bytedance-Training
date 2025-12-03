const fs = require('fs');
const path = require('path');

// 数据文件路径
const DATA_FILE = path.join(__dirname, '../data/todos.json');

/**
 * 读取所有 Todo 数据
 * @returns {Array} Todo 列表
 */
function readTodos() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // 如果文件不存在或解析错误，返回空数组
    return [];
  }
}

/**
 * 将 Todo 数据写入文件
 * @param {Array} todos - Todo 列表
 */
function writeTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf-8');
}

/**
 * 生成唯一 ID
 * @returns {string} 唯一标识符
 */
function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 5);
}

/**
 * 获取所有 Todo
 * @returns {Array} 所有 Todo 列表
 */
function getAllTodos() {
  return readTodos();
}

/**
 * 根据 ID 获取单个 Todo
 * @param {string} id - Todo ID
 * @returns {Object|null} Todo 对象或 null
 */
function getTodoById(id) {
  const todos = readTodos();
  return todos.find(todo => todo.id === id) || null;
}

/**
 * 创建新的 Todo
 * @param {string} title - 任务标题
 * @param {boolean} completed - 是否完成，默认 false
 * @returns {Object} 创建的 Todo 对象
 */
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

/**
 * 更新 Todo
 * @param {string} id - Todo ID
 * @param {Object} updates - 更新的字段 { title?, completed? }
 * @returns {Object|null} 更新后的 Todo 对象或 null
 */
function updateTodo(id, updates) {
  const todos = readTodos();
  const index = todos.findIndex(todo => todo.id === id);
  
  if (index === -1) {
    return null;
  }
  
  // 只更新提供的字段
  if (updates.title !== undefined) {
    todos[index].title = updates.title;
  }
  if (updates.completed !== undefined) {
    todos[index].completed = updates.completed;
  }
  
  writeTodos(todos);
  
  return todos[index];
}

/**
 * 删除 Todo
 * @param {string} id - Todo ID
 * @returns {boolean} 是否删除成功
 */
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
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo
};

