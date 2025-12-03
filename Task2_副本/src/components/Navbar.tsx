// Link 是 react-router-dom 提供的组件，用于在不同页面间跳转（不刷新页面）
import { Link } from 'react-router-dom';
// ShoppingCart 是 lucide-react 库提供的图标组件
import { ShoppingCart } from 'lucide-react';
// useCartStore 是我们自己定义的 hook，用于获取购物车数据
import { useCartStore } from '../store/useCartStore';

export const Navbar = () => {
  // 从 store 中解构出 toggleCart（开关购物车）和 getTotalItems（获取总数）
  const { toggleCart, getTotalItems } = useCartStore();

  return (
    // nav 标签：语义化 HTML，表示导航区域
    // sticky top-0: 吸顶效果
    <nav className="bg-white/95 backdrop-blur-sm border-b border-gray-200/80 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo 区域，点击跳转回首页 */}
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent hover:from-gray-700 hover:to-gray-900 transition-all">
            电商平台
          </Link>

          <div className="flex items-center gap-6">
            {/* 商品列表链接 */}
            <Link
              to="/"
              className="text-gray-700 hover:text-gray-900 transition-colors font-medium relative group"
            >
              商品列表
              {/* 底部下划线动画效果 */}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gray-900 group-hover:w-full transition-all duration-300"></span>
            </Link>

            {/* 购物车按钮 */}
            <button
              onClick={toggleCart} // 点击触发 toggleCart 函数
              className="relative p-2 text-gray-700 hover:text-gray-900 transition-all hover:bg-gray-50 rounded-lg group"
            >
              <ShoppingCart size={24} className="group-hover:scale-110 transition-transform" />
              
              {/* 只有当商品数量大于 0 时才显示红点 */}
              {getTotalItems() > 0 && (
                <span className="absolute top-0 right-0 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold shadow-lg animate-pulse">
                  {getTotalItems()}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
