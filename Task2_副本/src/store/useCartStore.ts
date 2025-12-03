// 引入 zustand 库的 create 函数，用于创建全局状态管理 store
// zustand 是一个流行的第三方状态管理库，比 Redux 更简单
import { create } from 'zustand';
// 引入我们自己定义的 CartItem 类型
import type { CartItem } from '../types';

// 定义购物车状态的接口（TypeScript）
interface CartState {
  items: CartItem[]; // 购物车里的商品列表
  isOpen: boolean; // 购物车抽屉是否打开
  // 下面是操作状态的函数定义
  toggleCart: () => void; // 切换购物车开关
  addToCart: (item: CartItem) => void; // 添加商品
  removeFromCart: (itemId: string, color: string, size: string) => void; // 移除商品
  updateQuantity: (itemId: string, color: string, size: string, quantity: number) => void; // 更新数量
  getTotalPrice: () => number; // 计算总价
  getTotalItems: () => number; // 计算总数量
}

// 创建 store
// set: zustand 提供的函数，用来更新状态
// get: zustand 提供的函数，用来获取当前状态
export const useCartStore = create<CartState>((set, get) => ({
  items: [], // 初始商品列表为空
  isOpen: false, // 初始购物车是关闭的

  // 切换购物车显示/隐藏
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  // 添加商品到购物车
  addToCart: (newItem) => {
    set((state) => {
      // .find() 是 JavaScript 数组原生方法，查找符合条件的第一个元素
      // 检查购物车里是否已经有了这个商品（ID、颜色、尺寸都一样）
      const exists = state.items.find(
        (i) =>
          i.id === newItem.id &&
          i.selectedColor === newItem.selectedColor &&
          i.selectedSize === newItem.selectedSize
      );

      if (exists) {
        // 如果存在，就更新数量
        return {
          // .map() 是 JavaScript 数组原生方法，遍历数组并返回新数组
          items: state.items.map((i) =>
            // 如果是同一个商品，就增加数量
            i.id === newItem.id &&
            i.selectedColor === newItem.selectedColor &&
            i.selectedSize === newItem.selectedSize
              ? { ...i, quantity: i.quantity + newItem.quantity } // ...i 是展开运算符，保留原对象属性
              : i // 如果不是目标商品，保持原样
          ),
        };
      }
      // 如果不存在，就添加到数组末尾
      // [...state.items, newItem] 创建一个新数组，包含原有项和新项
      return { items: [...state.items, newItem] };
    });
  },

  // 从购物车移除商品
  removeFromCart: (itemId, color, size) => {
    set((state) => ({
      // .filter() 是 JavaScript 数组原生方法，过滤掉不符合条件的元素
      // 这里保留那些 ID、颜色或尺寸不匹配的商品（即删除了匹配的那个）
      items: state.items.filter(
        (i) =>
          !(i.id === itemId && i.selectedColor === color && i.selectedSize === size)
      ),
    }));
  },

  // 更新商品数量
  updateQuantity: (itemId, color, size, quantity) => {
    // 如果数量小于等于0，就直接删除该商品
    if (quantity <= 0) {
      get().removeFromCart(itemId, color, size);
      return;
    }
    // 否则更新数量
    set((state) => ({
      items: state.items.map((i) =>
        i.id === itemId && i.selectedColor === color && i.selectedSize === size
          ? { ...i, quantity }
          : i
      ),
    }));
  },

  // 计算总价
  getTotalPrice: () => {
    // .reduce() 是 JavaScript 数组原生方法，用于累加计算
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  // 计算总件数
  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
