// 引入 React Hooks
// useMemo: 用于缓存计算结果，避免每次渲染都重新计算，优化性能
import { useEffect, useMemo } from 'react';
// 引入自定义组件
import { ProductCard } from '../features/product/ProductCard';
import { Filter } from '../features/product/Filter';
import { Sort } from '../features/product/Sort';
import { Pagination } from '../components/Pagination';
// 引入全局 store
import { useProductStore } from '../store/useProductStore';
// 引入模拟数据
import { mockProducts } from '../mocks/data';

export const ProductListPage = () => {
  // 从 store 中解构出所需的数据和方法
  const {
    filteredProducts, // 经过筛选后的商品列表
    currentPage, // 当前页码
    pageSize, // 每页显示数量
    setProducts, // 设置商品数据的方法
    setCurrentPage, // 切换页码的方法
  } = useProductStore();

  // 初始化：组件挂载时，将模拟数据加载到 store 中
  useEffect(() => {
    setProducts(mockProducts);
  }, [setProducts]);

  // 计算当前页应该显示的商品
  // useMemo 确保只有在 filteredProducts, currentPage, pageSize 变化时才重新计算
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize; // 计算起始索引
    const end = start + pageSize; // 计算结束索引
    // .slice() 是 JS 数组原生方法，截取数组的一部分
    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage, pageSize]);

  // 计算总页数
  // Math.ceil() 是 JS 原生数学方法，用于向上取整
  const totalPages = Math.ceil(filteredProducts.length / pageSize);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* 左侧：筛选栏组件 */}
        <Filter />

        {/* 右侧：主内容区 */}
        <main className="flex-1">
          {/* 排序栏组件 */}
          <Sort />

          {/* 商品数量提示 */}
          <div className="mb-4 text-sm text-gray-600 font-medium">
            共找到 <span className="text-blue-600 font-semibold">{filteredProducts.length}</span> 件商品
          </div>

          {/* 商品列表区域 */}
          {paginatedProducts.length > 0 ? (
            // 如果有商品
            <>
              {/* grid 布局：响应式网格 */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* 分页组件：只有总页数大于1时才显示 */}
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          ) : (
            // 如果没有商品（都被筛选掉了）
            <div className="text-center py-16">
              <p className="text-lg font-medium text-gray-600">暂无商品</p>
              <p className="text-sm mt-2 text-gray-500">请尝试调整筛选条件</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
