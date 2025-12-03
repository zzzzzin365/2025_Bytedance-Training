// 引入 React 内置的类型定义
// ButtonHTMLAttributes: 按钮的标准 HTML 属性（如 onClick, disabled 等）
// ReactNode: React 能够渲染的任何内容（文本、数字、JSX 等）
import type { ButtonHTMLAttributes, ReactNode } from 'react';
// 引入 classnames 库，用于动态组合 CSS 类名，非常方便
import classNames from 'classnames';

// 定义按钮组件的属性接口
// 继承了原生 button 的所有属性，并添加了我们自定义的属性
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline'; // 按钮样式变体
  size?: 'sm' | 'md' | 'lg'; // 按钮尺寸
  children: ReactNode; // 按钮内容
}

// 定义 Button 组件
export const Button = ({
  variant = 'primary', // 默认样式为 primary
  size = 'md', // 默认尺寸为 md
  className, // 允许从外部传入额外的类名
  children, // 按钮内部的内容
  ...props // 剩余的其他属性（如 onClick, type 等）
}: ButtonProps) => {
  return (
    // ...props 将剩余属性展开到 button 标签上
    <button
      className={classNames(
        // 基础样式：字体中等粗细、圆角、过渡动画等
        'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-sm hover:shadow-md',
        {
          // 根据 variant 属性动态添加类名
          'bg-gradient-to-r from-gray-900 to-black text-white hover:from-gray-800 hover:to-gray-900 focus:ring-gray-900 active:scale-95': variant === 'primary',
          'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-900 hover:from-gray-300 hover:to-gray-400 focus:ring-gray-500 active:scale-95': variant === 'secondary',
          'border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 focus:ring-gray-500 active:scale-95': variant === 'outline',
          
          // 根据 size 属性动态添加类名
          'px-3 py-1.5 text-sm': size === 'sm',
          'px-4 py-2 text-base': size === 'md',
          'px-6 py-3 text-lg': size === 'lg',
        },
        className // 合并外部传入的类名
      )}
      {...props}
    >
      {children}
    </button>
  );
};
