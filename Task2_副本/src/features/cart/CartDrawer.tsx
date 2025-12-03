// 引入图标组件
import { X } from 'lucide-react';
// 引入我们自定义的购物车状态 hook
import { useCartStore } from '../../store/useCartStore';
// 引入购物车商品组件
import { CartItem } from './CartItem';
// 引入路由链接组件
import { Link } from 'react-router-dom';

export const CartDrawer = () => {
  // 从 store 中解构出所需的状态和方法
  const { isOpen, toggleCart, items, getTotalPrice, getTotalItems } =
    useCartStore();

  // 如果购物车没打开，就什么都不渲染（返回 null）
  if (!isOpen) return null;

  return (
    // <>...</> 是 React Fragment 的简写，用于包裹多个元素而不增加额外的 DOM 节点
    <>
      {/* 遮罩层：点击阴影区域关闭购物车 */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={toggleCart}
      />

      {/* 抽屉主体：固定在右侧 */}
      <div className="fixed right-0 top-0 h-full w-full md:w-96 bg-white shadow-2xl z-50 flex flex-col">
        {/* 头部：标题和关闭按钮 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-lg font-bold text-gray-900">购物车</h2>
          <button
            onClick={toggleCart}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} className="text-gray-600" />
          </button>
        </div>

        {/* 购物车内容区域：可滚动 */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            // 如果购物车为空
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <p className="text-lg mb-2">购物车是空的</p>
              <p className="text-sm">快去挑选心仪的商品吧</p>
            </div>
          ) : (
            // 如果有商品，遍历显示
            <div>
              {items.map((item, index) => (
                // 这里的 key 使用组合 ID，确保唯一性
                <CartItem key={`${item.id}-${item.selectedColor}-${item.selectedSize}-${index}`} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* 底部结算栏：只有当有商品时才显示 */}
        {items.length > 0 && (
          <div className="border-t p-4 space-y-3">
            <div className="flex items-center justify-between text-lg font-bold">
              <span>总计:</span>
              <span className="text-red-600">¥{getTotalPrice().toFixed(2)}</span>
            </div>
            <div className="text-sm text-gray-500">
              共 {getTotalItems()} 件商品
            </div>
            <Link
              to="/checkout"
              onClick={toggleCart} // 点击结算时关闭购物车
              className="block w-full bg-gradient-to-r from-gray-900 to-black text-white py-3 rounded-lg hover:from-gray-800 hover:to-gray-900 transition-all text-center font-medium shadow-lg hover:shadow-xl active:scale-98"
            >
              去结算
            </Link>
          </div>
        )}
      </div>
    </>
  );
};
