// 引入 React 内置 Hooks
// useState: 管理组件内部状态
// useEffect: 处理副作用（如数据获取、DOM操作等）
import { useState, useEffect } from 'react';
// 引入 React Router Hooks
// useParams: 获取 URL 中的参数（如 /product/123 中的 123）
// useNavigate: 用于编程式跳转页面
import { useParams, useNavigate } from 'react-router-dom';
// 引入自定义组件和 Hooks
import { useCartStore } from '../store/useCartStore';
import { Gallery } from '../features/detail/Gallery';
import { SpecSelector } from '../features/detail/SpecSelector';
import { ProductCard } from '../features/product/ProductCard';
import { mockProducts } from '../mocks/data';
import type { Product } from '../types';

// 模拟的尺码和颜色数据
const sizes = ['S', 'M', 'L', 'XL'];
const colors = ['黑', '白', '蓝'];

export const ProductDetailPage = () => {
  // 获取 URL 参数中的 id
  const { id } = useParams<{ id: string }>();
  // 获取跳转函数
  const navigate = useNavigate();
  
  // 定义组件状态
  const [product, setProduct] = useState<Product | null>(null); // 当前商品信息
  const [selectedSize, setSelectedSize] = useState(''); // 选中的尺码
  const [selectedColor, setSelectedColor] = useState(''); // 选中的颜色
  
  // 从 store 中获取 addToCart 方法
  const addToCart = useCartStore((s) => s.addToCart);

  // 当 id 变化时，重新查找商品
  useEffect(() => {
    // .find() 是 JS 数组原生方法
    const foundProduct = mockProducts.find((p) => p.id === id);
    if (foundProduct) {
      setProduct(foundProduct);
    }
  }, [id]); // 依赖数组：只有 id 变了才执行

  // 如果没找到商品，显示提示信息
  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-lg font-medium text-gray-600">商品不存在</p>
        <button
          onClick={() => navigate('/')} // 点击返回首页
          className="mt-4 text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          返回商品列表
        </button>
      </div>
    );
  }

  // 处理加入购物车逻辑
  const handleAddToCart = () => {
    // 验证是否选择了尺码和颜色
    if (!selectedSize || !selectedColor) {
      alert('请选择尺码和颜色'); // JS 原生弹窗
      return;
    }
    // 调用 store 的方法添加商品
    addToCart({
      ...product, // 展开商品原有属性
      selectedSize, // 添加选中尺码
      selectedColor, // 添加选中颜色
      quantity: 1, // 默认数量为 1
    });
    alert('已加入购物车');
  };

  // 获取推荐商品（同分类的其他商品）
  const recommendedProducts = mockProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4); // 取前 4 个

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
        {/* 左侧：图片画廊组件 */}
        <Gallery images={product.images} title={product.title} />

        {/* 右侧：信息与规格 */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
              {product.title}
            </h1>
            {/* 标签列表 */}
            <div className="flex items-center gap-2 mb-4">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs border border-red-200 bg-red-50 text-red-600 px-2 py-1 rounded-md font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* 价格显示 */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold bg-gradient-to-r from-red-600 to-red-700 bg-clip-text text-transparent">
              ¥{product.price}
            </span>
            {product.originalPrice && (
              <span className="text-lg text-gray-400 line-through">
                ¥{product.originalPrice}
              </span>
            )}
          </div>

          <div className="text-sm text-gray-600">
            销量: {product.sales} | 分类: {product.category}
          </div>

          {/* 规格选择组件 */}
          <SpecSelector
            sizes={sizes}
            colors={colors}
            selectedSize={selectedSize}
            selectedColor={selectedColor}
            onSizeChange={setSelectedSize}
            onColorChange={setSelectedColor}
          />

          {/* 加入购物车按钮 */}
          <div className="pt-6 border-t">
            <button
              onClick={handleAddToCart}
              className="w-full bg-gradient-to-r from-gray-900 to-black text-white py-4 rounded-lg hover:from-gray-800 hover:to-gray-900 transition-all font-medium shadow-lg hover:shadow-xl active:scale-98"
            >
              加入购物车
            </button>
          </div>

          {/* 商品详情描述（纯展示文本） */}
          <div className="pt-6 border-t">
            <h3 className="font-bold mb-2">商品详情</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              这是一款优质的商品，采用精选材料制作，工艺精湛，品质保证。
              适合日常穿着，舒适透气，时尚百搭。
            </p>
          </div>
        </div>
      </div>

      {/* 底部推荐商品区域 */}
      {recommendedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-xl font-bold mb-6 text-gray-900">推荐商品</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recommendedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
