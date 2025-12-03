import { useState } from 'react';
import { X } from 'lucide-react';
import { useProductStore } from '../../store/useProductStore';
import classNames from 'classnames';

const categories = ['全部', '男装', '女装', '鞋靴', '配饰'];

export const Filter = () => {
  // 从 store 获取全局筛选状态
  const { filter, setFilter } = useProductStore();
  
  // 本地状态：用于管理价格输入框的值（用户输入时暂不更新全局，点了确定才更新）
  const [minPrice, setMinPrice] = useState(
    filter.minPrice?.toString() || ''
  );
  const [maxPrice, setMaxPrice] = useState(
    filter.maxPrice?.toString() || ''
  );
  
  // 移动端控制侧边栏开关
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // 处理分类切换
  const handleCategoryChange = (category: string) => {
    setFilter({
      category: category === '全部' ? '' : category, // 选全部则清空分类条件
    });
  };

  // 提交价格筛选
  const handlePriceFilter = () => {
    setFilter({
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
    });
  };

  // 清空价格筛选
  const clearPriceFilter = () => {
    setMinPrice('');
    setMaxPrice('');
    setFilter({ minPrice: null, maxPrice: null });
  };

  return (
    <>
      {/* 移动端筛选按钮（仅在移动端显示） */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="md:hidden fixed bottom-4 right-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-full shadow-xl hover:shadow-2xl hover:from-blue-700 hover:to-blue-800 transition-all z-40 font-medium"
      >
        筛选
      </button>

      {/* 侧边栏筛选容器 */}
      <aside
        className={classNames(
          'w-full md:w-64 flex-shrink-0 space-y-6 transition-transform duration-300',
          {
            // 移动端：全屏覆盖
            'fixed md:static inset-0 bg-white z-50 md:z-auto overflow-y-auto':
              isMobileOpen,
            // 桌面端：始终显示，移动端默认隐藏
            'hidden md:block': !isMobileOpen,
          }
        )}
      >
        <div className="p-4 md:p-0">
          {/* 移动端关闭按钮 */}
          {isMobileOpen && (
            <div className="flex items-center justify-between mb-4 md:hidden">
              <h2 className="text-lg font-bold">筛选</h2>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <X size={24} />
              </button>
            </div>
          )}

          {/* 分类列表 */}
          <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
            <h3 className="font-bold mb-3 text-gray-900">分类</h3>
            <ul className="space-y-2 text-sm">
              {categories.map((c) => (
                <li
                  key={c}
                  onClick={() => handleCategoryChange(c)}
                  className={classNames(
                    'cursor-pointer transition-all px-2 py-1.5 rounded-md',
                    {
                      // 选中样式
                      'text-blue-600 font-medium bg-blue-50 border border-blue-200':
                        (c === '全部' && !filter.category) ||
                        filter.category === c,
                      // 未选中样式
                      'text-gray-600 hover:text-blue-600 hover:bg-gray-50': !(
                        (c === '全部' && !filter.category) ||
                        filter.category === c
                      ),
                    }
                  )}
                >
                  • {c}
                </li>
              ))}
            </ul>
          </div>

          {/* 价格区间输入 */}
          <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900">价格区间</h3>
              {(filter.minPrice !== null || filter.maxPrice !== null) && (
                <button
                  onClick={clearPriceFilter}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                  清除
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                className="border border-gray-300 p-2 w-full text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="最低价"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <span className="text-gray-500 font-medium">-</span>
              <input
                type="number"
                className="border border-gray-300 p-2 w-full text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="最高价"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
            <button
              onClick={handlePriceFilter}
              className="mt-3 w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 rounded-md hover:from-blue-700 hover:to-blue-800 transition-all text-sm font-medium shadow-md hover:shadow-lg"
            >
              确定
            </button>
          </div>
        </div>
      </aside>

      {/* 移动端遮罩层 */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
};
