// fs: [JS内置模块(Node.js)] 文件系统模块，用于读写文件
const fs = require('fs');

// path: [JS内置模块(Node.js)] 路径处理模块，用于拼接和处理文件路径
const path = require('path');

// 数据文件路径
// path.join: [JS内置函数(Node.js)] 将多个路径片段拼接成一个完整的路径
// __dirname: [JS内置变量(Node.js)] 当前文件所在的文件夹的绝对路径
const DATA_FILE = path.join(__dirname, '../data/todos.json');

/**
 * readTodos [自定义函数]
 * 读取所有 Todo 数据
 * @returns {Array} Todo 列表
 */
function readTodos() {
  try {
    // fs.readFileSync: [JS内置函数(Node.js)] 同步读取文件内容
    // 'utf-8': 指定文件编码格式
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    
    // JSON.parse: [JS内置函数] 将 JSON 字符串转换成 JavaScript 对象(这里是数组)
    return JSON.parse(data);
  } catch (error) {
    // try...catch: [JS内置语法] 捕获并处理代码运行时的错误
    // 如果文件不存在或解析错误，返回空数组
    return [];
  }
}

/**
 * writeTodos [自定义函数]
 * 将 Todo 数据写入文件
 * @param {Array} todos - Todo 列表
 */
function writeTodos(todos) {
  // JSON.stringify: [JS内置函数] 将 JavaScript 对象转换成 JSON 字符串
  // null, 2: 用于格式化输出，让生成的 JSON 文件带有缩进，方便阅读
  // fs.writeFileSync: [JS内置函数(Node.js)] 同步将数据写入文件，会覆盖原内容
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf-8');
}

/**
 * generateId [自定义函数]
 * 生成唯一 ID
 * @returns {string} 唯一标识符
 */
function generateId() {
  // Date.now(): [JS内置函数] 获取当前时间戳
  // toString(): [JS内置函数] 转为字符串
  // Math.random(): [JS内置函数] 生成 0-1 之间的随机小数
  // substr(2, 5): [JS内置函数] 截取字符串，从第2位开始截取5位
  return Date.now().toString() + Math.random().toString(36).substr(2, 5);
}

/**
 * getAllTodos [自定义函数]
 * 获取所有 Todo
 * @returns {Array} 所有 Todo 列表
 */
function getAllTodos() {
  // 调用自定义的 readTodos 函数读取数据
  return readTodos();
}

/**
 * getTodoById [自定义函数]
 * 根据 ID 获取单个 Todo
 * @param {string} id - Todo ID
 * @returns {Object|null} Todo 对象或 null
 */
function getTodoById(id) {
  const todos = readTodos();
  // Array.find: [JS内置函数] 遍历数组，返回第一个满足条件的元素
  // (todo => todo.id === id): [JS内置语法] 箭头函数，作为查找条件
  return todos.find(todo => todo.id === id) || null;
}

/**
 * createTodo [自定义函数]
 * 创建新的 Todo
 * @param {string} title - 任务标题
 * @param {boolean} completed - 是否完成，默认 false
 * @returns {Object} 创建的 Todo 对象
 */
function createTodo(title, completed = false) {
  const todos = readTodos();
  
  // 创建一个新的对象
  const newTodo = {
    id: generateId(), // 调用自定义函数生成 ID
    title: title,
    completed: completed,
    // new Date().toISOString(): [JS内置函数] 获取当前时间的 ISO 格式字符串
    createdAt: new Date().toISOString()
  };
  
  // Array.push: [JS内置函数] 向数组末尾添加一个元素
  todos.push(newTodo);
  
  // 调用自定义函数保存到文件
  writeTodos(todos);
  
  return newTodo;
}

/**
 * updateTodo [自定义函数]
 * 更新 Todo
 * @param {string} id - Todo ID
 * @param {Object} updates - 更新的字段 { title?, completed? }
 * @returns {Object|null} 更新后的 Todo 对象或 null
 */
function updateTodo(id, updates) {
  const todos = readTodos();
  
  // Array.findIndex: [JS内置函数] 遍历数组，返回第一个满足条件的元素的索引（位置）
  const index = todos.findIndex(todo => todo.id === id);
  
  // 如果没找到，返回 -1
  if (index === -1) {
    return null;
  }
  
  // 只更新提供的字段
  // undefined: [JS内置关键字] 表示变量未定义或没有值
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
 * deleteTodo [自定义函数]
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
  
  // Array.splice: [JS内置函数] 从数组中删除元素
  // index: 开始删除的位置
  // 1: 删除的数量（这里是删除1个）
  todos.splice(index, 1);
  
  writeTodos(todos);
  
  return true;
}

// module.exports: [JS内置对象(Node.js)] 导出模块，让其他文件可以通过 require 使用这些函数
module.exports = {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo
};
