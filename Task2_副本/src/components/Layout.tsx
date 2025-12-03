// 引入 React 类型
import type { ReactNode } from 'react';
// 引入我们自己定义的 Navbar 组件
import { Navbar } from './Navbar';

// 定义 Layout 组件的属性
interface LayoutProps {
  children: ReactNode; // 子元素，这里指页面中间变化的内容
}

// Layout 组件：用于包裹所有页面，提供统一的头部和底部
export const Layout = ({ children }: LayoutProps) => {
  return (
    // min-h-screen: 最小高度为屏幕高度
    // flex flex-col: 垂直方向的弹性布局
    <div className="min-h-screen flex flex-col">
      {/* 头部导航栏 */}
      <Navbar />
      
      {/* 主体内容区域 */}
      {/* flex-1: 占据剩余的所有垂直空间，保证 footer 始终在底部 */}
      <main className="flex-1">{children}</main>
      
      {/* 底部区域 */}
      <footer className="bg-gradient-to-b from-gray-900 to-gray-800 text-white py-8 mt-16 border-t border-gray-700/50">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">© 2024 电商平台演示. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
