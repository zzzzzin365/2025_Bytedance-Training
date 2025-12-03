import type { Product } from '../../types';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  return (
    // 点击整个卡片跳转到详情页
    <Link
      to={`/product/${product.id}`}
      className="group border border-gray-200 rounded-lg hover:shadow-xl transition-all duration-300 bg-white block overflow-hidden hover:border-gray-300"
    >
      {/* 缩略图区域 */}
      <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
        <img
          src={product.images[0]}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {/* 如果有原价，显示“折扣”标签 */}
        {product.originalPrice && (
          <div className="absolute top-2 right-2 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs px-2.5 py-1 rounded-full font-semibold shadow-lg">
            折扣
          </div>
        )}
      </div>

      {/* 商品信息区域 */}
      <div className="p-3">
        {/* 标题 - 限制显示两行，多出的显示省略号 */}
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 min-h-[2.5rem] group-hover:text-gray-900 transition-colors">
          {product.title}
        </h3>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {/* 现价 */}
            <span className="text-red-600 font-bold text-lg">¥{product.price}</span>
            {/* 原价 - 显示删除线 */}
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">
                ¥{product.originalPrice}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500">销量 {product.sales}</div>
        </div>

        {/* 标签列表 */}
        <div className="mt-2 flex flex-wrap gap-1">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] border border-red-200 bg-red-50 text-red-600 px-1.5 py-0.5 rounded-md font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
};
