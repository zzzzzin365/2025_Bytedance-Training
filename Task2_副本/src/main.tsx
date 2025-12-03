import { StrictMode } from 'react' // 引入 React 内置的严格模式组件，用于检查潜在问题
import { createRoot } from 'react-dom/client' // 引入 React DOM 库的 createRoot 函数，用于创建 React 应用的根节点
import './index.css' // 引入全局样式文件
import App from './App.tsx' // 引入我们自己编写的 App 组件，这是应用的主入口

// document.getElementById('root') 是 JavaScript 原生自带的方法，用于获取页面中 ID 为 'root' 的 HTML 元素
// ! 是 TypeScript 语法，表示“我确定这个元素一定存在，不会是空的”
// createRoot(...) 是 React DOM 库的函数，将获取到的 HTML 元素变成 React 的根容器
createRoot(document.getElementById('root')!).render(
  // .render(...) 是 React 根容器的方法，用于将 React 组件渲染（显示）到页面上
  
  // <StrictMode> 是 React 内置组件，它包裹的内容在开发模式下会运行两次，帮助发现副作用和过时的 API
  <StrictMode>
    {/* <App /> 是我们自己创建的组件，作为整个应用的顶层组件 */}
    <App />
  </StrictMode>,
)
