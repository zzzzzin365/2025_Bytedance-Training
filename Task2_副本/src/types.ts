// TypeScript 接口定义
// interface 是 TypeScript 的关键字，用来定义对象的形状（结构）
// export 表示导出这个接口，让其他文件可以引用

// 定义商品的数据结构
export interface Product {
  id: string; // 商品ID，字符串类型
  title: string; // 商品标题，字符串类型
  price: number; // 价格，数字类型
  originalPrice?: number; // 原价，可选属性（可能没有），数字类型
  sales: number; // 销量，数字类型
  // tags 是一个数组，里面的元素只能是这四个字符串中的一个
  tags: ('新品' | '热销' | '折扣' | '推荐')[];
  category: string; // 分类，字符串类型
  images: string[]; // 图片数组，存放图片链接，第一张为缩略图
}

// 定义购物车商品的数据结构
// extends Product 表示这个接口继承了 Product 的所有属性
// 也就是说 CartItem 包含了 Product 的所有字段，还额外增加了下面三个
export interface CartItem extends Product {
  selectedColor: string; // 用户选中的颜色
  selectedSize: string; // 用户选中的尺寸
  quantity: number; // 购买数量
}

// 定义排序类型
// type 是 TypeScript 用来定义类型别名的关键字
// 这里的 SortType 只能是这三个字符串中的一个
export type SortType = 'price-asc' | 'price-desc' | 'sales';

// 定义筛选状态的数据结构
export interface FilterState {
  category: string; // 当前选中的分类
  minPrice: number | null; // 最低价格，可以是数字或者 null（表示没填）
  maxPrice: number | null; // 最高价格，可以是数字或者 null
}
