import classNames from 'classnames';

interface SpecSelectorProps {
  sizes: string[]; // 可选尺码列表
  colors: string[]; // 可选颜色列表
  selectedSize: string; // 当前选中尺码
  selectedColor: string; // 当前选中颜色
  onSizeChange: (size: string) => void; // 切换尺码回调
  onColorChange: (color: string) => void; // 切换颜色回调
}

export const SpecSelector = ({
  sizes,
  colors,
  selectedSize,
  selectedColor,
  onSizeChange,
  onColorChange,
}: SpecSelectorProps) => {
  return (
    <div className="space-y-6">
      {/* 尺码选择区域 */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3">
          尺码 <span className="text-red-500">*</span>
        </h3>
        <div className="flex flex-wrap gap-3">
          {sizes.map((size) => (
            <button
              key={size}
              onClick={() => onSizeChange(size)}
              className={classNames(
                'px-6 py-2.5 border-2 rounded-lg transition-all min-w-[60px] font-medium shadow-sm hover:shadow-md',
                {
                  // 选中状态样式
                  'border-blue-600 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700 font-semibold shadow-md':
                    selectedSize === size,
                  // 未选中状态样式
                  'border-gray-300 hover:border-gray-400 hover:bg-gray-50 active:scale-95':
                    selectedSize !== size,
                }
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* 颜色选择区域 */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3">
          颜色 <span className="text-red-500">*</span>
        </h3>
        <div className="flex flex-wrap gap-3">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => onColorChange(color)}
              className={classNames(
                'px-6 py-2.5 border-2 rounded-lg transition-all min-w-[60px] font-medium shadow-sm hover:shadow-md',
                {
                  // 选中状态样式
                  'border-blue-600 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700 font-semibold shadow-md':
                    selectedColor === color,
                  // 未选中状态样式
                  'border-gray-300 hover:border-gray-400 hover:bg-gray-50 active:scale-95':
                    selectedColor !== color,
                }
              )}
            >
              {color}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
