// 引入图标
import { Trash2, Plus, Minus } from 'lucide-react';
// 引入类型定义
import type { CartItem as CartItemType } from '../../types';
// 引入 store
import { useCartStore } from '../../store/useCartStore';

interface CartItemProps {
  item: CartItemType;
}

export const CartItem = ({ item }: CartItemProps) => {
  // 获取移除商品和更新数量的方法
  const { removeFromCart, updateQuantity } = useCartStore();

  // 处理移除商品
  const handleRemove = () => {
    removeFromCart(item.id, item.selectedColor, item.selectedSize);
  };

  // 处理数量变化
  // delta 为变化量，+1 或 -1
  const handleQuantityChange = (delta: number) => {
    const newQuantity = item.quantity + delta;
    updateQuantity(item.id, item.selectedColor, item.selectedSize, newQuantity);
  };

  return (
    <div className="flex gap-4 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
      {/* 商品图片 */}
      <div className="w-20 h-20 flex-shrink-0 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg overflow-hidden shadow-sm">
        <img
          src={item.images[0]}
          alt={item.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* 商品信息 */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
          {item.title}
        </h3>
        <div className="text-xs text-gray-500 mb-2">
          规格: {item.selectedSize} / {item.selectedColor}
        </div>
        <div className="flex items-center justify-between">
          <div className="text-red-600 font-bold">¥{item.price}</div>
          {/* 数量控制器 */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => handleQuantityChange(-1)}
              className="p-1 hover:bg-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={item.quantity <= 1} // 数量<=1时禁用减号
            >
              <Minus size={16} className="text-gray-700" />
            </button>
            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
            <button
              onClick={() => handleQuantityChange(1)}
              className="p-1 hover:bg-white rounded transition-colors"
            >
              <Plus size={16} className="text-gray-700" />
            </button>
          </div>
        </div>
      </div>

      {/* 删除按钮 */}
      <button
        onClick={handleRemove}
        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};
