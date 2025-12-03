import { useProductStore } from '../../store/useProductStore';
import type { SortType } from '../../types';
import classNames from 'classnames';

export const Sort = () => {
  // 从 store 获取排序状态和设置方法
  const { sortType, setSortType } = useProductStore();

  // 定义排序选项
  const sortOptions: { label: string; value: SortType }[] = [
    { label: '销量', value: 'sales' },
    { label: '价格从低到高', value: 'price-asc' },
    { label: '价格从高到低', value: 'price-desc' },
  ];

  return (
    <div className="bg-gradient-to-r from-gray-50 to-white p-3 mb-4 border border-gray-200 rounded-lg shadow-sm flex items-center justify-between flex-wrap gap-2">
      <div className="flex items-center gap-4 text-sm">
        <span className="font-bold text-gray-900">排序:</span>
        <div className="flex gap-4">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setSortType(option.value)} // 点击切换排序
              className={classNames(
                'transition-all px-3 py-1.5 rounded-md',
                {
                  // 选中样式
                  'text-blue-600 font-medium bg-blue-50 border border-blue-200': sortType === option.value,
                  // 未选中样式
                  'text-gray-600 hover:text-blue-600 hover:bg-gray-50': sortType !== option.value,
                }
              )}
            >
              {option.label}
              {/* 如果选中，显示箭头指示 */}
              {sortType === option.value && (
                <span className="ml-1">
                  {option.value === 'price-asc' ? '↑' : option.value === 'price-desc' ? '↓' : ''}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
