// useState 是 React 的内置 Hook，用于在组件内部管理状态
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryProps {
  images: string[];
  title: string;
}

export const Gallery = ({ images, title }: GalleryProps) => {
  // useState(0) 表示默认选中第 0 张图片（第一张）
  // selectedIndex 是当前选中的索引
  // setSelectedIndex 是用来更新索引的函数
  const [selectedIndex, setSelectedIndex] = useState(0);

  // 切换下一张
  const nextImage = () => {
    // (当前 + 1) % 总数，实现循环播放
    setSelectedIndex((prev) => (prev + 1) % images.length);
  };

  // 切换上一张
  const prevImage = () => {
    // (当前 - 1 + 总数) % 总数，防止出现负数
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="space-y-4">
      {/* 主图区域 */}
      <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden group shadow-lg">
        <img
          src={images[selectedIndex]} // 显示当前选中的图片
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* 左右切换按钮（只在有多张图且是桌面端时显示） */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-xl transition-all opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95"
            >
              <ChevronLeft size={24} className="text-gray-700" />
            </button>
            <button
              onClick={nextImage}
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-xl transition-all opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95"
            >
              <ChevronRight size={24} className="text-gray-700" />
            </button>
          </>
        )}
        {/* 移动端滑动指示器（小圆点） */}
        {images.length > 1 && (
          <div className="md:hidden absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  idx === selectedIndex
                    ? 'w-6 bg-white' // 当前选中时变长变白
                    : 'w-2 bg-white/50' // 未选中时是半透明小圆点
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 缩略图列表（点击切换） */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`flex-shrink-0 w-20 h-20 border-2 rounded-lg overflow-hidden transition-all shadow-sm hover:shadow-md ${
                selectedIndex === idx
                  ? 'border-blue-600 ring-2 ring-blue-200 shadow-md scale-105' // 选中样式
                  : 'border-gray-200 hover:border-gray-400 active:scale-95' // 未选中样式
              }`}
            >
              <img
                src={img}
                alt={`${title} ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
