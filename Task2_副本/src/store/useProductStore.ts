import { create } from 'zustand'; // 引入 zustand 库用于状态管理
import type { Product, SortType, FilterState } from '../types'; // 引入类型定义

// 定义商品状态接口
interface ProductState {
  products: Product[]; // 所有商品数据
  filteredProducts: Product[]; // 经过筛选和排序后的商品数据（页面实际展示这个）
  sortType: SortType; // 当前排序方式
  filter: FilterState; // 当前筛选条件
  currentPage: number; // 当前页码
  pageSize: number; // 每页显示多少条
  
  // 更新状态的方法
  setProducts: (products: Product[]) => void;
  setSortType: (sortType: SortType) => void;
  setFilter: (filter: Partial<FilterState>) => void;
  setCurrentPage: (page: number) => void;
  applyFiltersAndSort: () => void; // 执行筛选和排序逻辑
}

// 创建 store
export const useProductStore = create<ProductState>((set, get) => ({
  products: [], // 初始为空
  filteredProducts: [], // 初始为空
  sortType: 'sales', // 默认按销量排序
  filter: {
    category: '', // 默认全部分类
    minPrice: null, // 默认无最低价
    maxPrice: null, // 默认无最高价
  },
  currentPage: 1, // 默认第一页
  pageSize: 12, // 默认每页12条

  // 设置商品数据（通常从 API 获取后调用）
  setProducts: (products) => {
    set({ products });
    get().applyFiltersAndSort(); // 数据更新后立即执行一次筛选排序
  },

  // 设置排序方式
  setSortType: (sortType) => {
    set({ sortType, currentPage: 1 }); // 切换排序后重置回第一页
    get().applyFiltersAndSort();
  },

  // 设置筛选条件
  setFilter: (newFilter) => {
    set((state) => ({
      filter: { ...state.filter, ...newFilter }, // 合并新的筛选条件
      currentPage: 1, // 筛选变了，重置回第一页
    }));
    get().applyFiltersAndSort();
  },

  // 切换页码
  setCurrentPage: (page) => {
    set({ currentPage: page });
  },

  // 核心逻辑：筛选和排序
  applyFiltersAndSort: () => {
    const { products, filter, sortType } = get(); // 获取当前状态
    let filtered = [...products]; // 复制一份商品数组，以免修改原数组

    // 1. 应用分类筛选
    if (filter.category) {
      // .filter() 是 JS 原生方法
      filtered = filtered.filter((p) => p.category === filter.category);
    }

    // 2. 应用价格筛选
    if (filter.minPrice !== null) {
      filtered = filtered.filter((p) => p.price >= filter.minPrice!);
    }
    if (filter.maxPrice !== null) {
      filtered = filtered.filter((p) => p.price <= filter.maxPrice!);
    }

    // 3. 应用排序
    // .sort() 是 JS 原生方法，用于数组排序
    filtered.sort((a, b) => {
      if (sortType === 'sales') return b.sales - a.sales; // 销量降序
      if (sortType === 'price-asc') return a.price - b.price; // 价格升序
      return b.price - a.price; // 价格降序
    });

    // 更新 filteredProducts，页面会自动刷新
    set({ filteredProducts: filtered });
  },
}));
