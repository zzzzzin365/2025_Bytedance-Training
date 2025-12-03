// 引入图标组件
import { ChevronLeft, ChevronRight } from 'lucide-react';
// 引入 classnames 用于处理复杂的类名逻辑
import classNames from 'classnames';

// 定义分页组件的属性
interface PaginationProps {
  currentPage: number; // 当前页码
  totalPages: number; // 总页数
  onPageChange: (page: number) => void; // 切换页码的回调函数
}

export const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) => {
  // Array.from 是 JS 原生方法，这里用来创建一个包含 1 到 totalPages 的数字数组
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  // 计算需要显示的页码，只显示当前页附近的页码，避免页数过多太长
  const getVisiblePages = () => {
    if (totalPages <= 7) return pages; // 如果总页数少，全显示
    if (currentPage <= 4) return pages.slice(0, 7); // 如果在前面几页，显示前7页
    if (currentPage >= totalPages - 3) return pages.slice(totalPages - 7); // 如果在最后几页，显示最后7页
    // 否则显示当前页的前3页和后3页
    // .slice() 是 JS 数组原生方法，用于截取数组
    return pages.slice(currentPage - 4, currentPage + 3);
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      {/* 上一页按钮 */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1} // 第一页时禁用
        className={classNames(
          'px-3 py-2 border rounded-lg text-sm transition-all shadow-sm',
          {
            // 非第一页时的样式
            'bg-white text-gray-700 hover:bg-gray-50 hover:shadow-md active:scale-95': currentPage > 1,
            // 第一页时的禁用样式
            'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200': currentPage === 1,
          }
        )}
      >
        <ChevronLeft size={16} className="inline" />
        上一页
      </button>

      {/* 页码按钮列表 */}
      {visiblePages.map((page) => (
        <button
          key={page} // React 列表渲染必须要有唯一的 key
          onClick={() => onPageChange(page)}
          className={classNames(
            'px-4 py-2 border rounded-lg text-sm transition-all shadow-sm min-w-[40px]',
            {
              // 当前页的高亮样式
              'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-600 text-blue-700 font-semibold shadow-md':
                page === currentPage,
              // 其他页的样式
              'bg-white text-gray-700 hover:bg-gray-50 hover:shadow-md active:scale-95 border-gray-300': page !== currentPage,
            }
          )}
        >
          {page}
        </button>
      ))}

      {/* 下一页按钮 */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages} // 最后一页时禁用
        className={classNames(
          'px-3 py-2 border rounded-lg text-sm transition-all shadow-sm',
          {
            'bg-white text-gray-700 hover:bg-gray-50 hover:shadow-md active:scale-95': currentPage < totalPages,
            'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200':
              currentPage === totalPages,
          }
        )}
      >
        下一页
        <ChevronRight size={16} className="inline" />
      </button>
    </div>
  );
};
