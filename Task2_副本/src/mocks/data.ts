import Mock from 'mockjs';
import type { Product } from '../types';

const { Random } = Mock;

const TAG_POOL = ['新品', '热销', '折扣', '推荐'] as const;
const CATEGORIES = ['男装', '女装', '鞋靴', '配饰'] as const;
const PRODUCT_COUNT = 16;

// 生成随机图片 URL (使用 placeholder 服务)
const getImageUrl = (seed: string | number, width = 400, height = 400) => {
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
};

const generateTags = (): Product['tags'] => {
  const count = Random.integer(1, TAG_POOL.length);
  const shuffled = Random.shuffle([...TAG_POOL]);
  return shuffled.slice(0, count) as Product['tags'];
};

const createProduct = (index: number): Product => {
  const price = Random.integer(59, 499);
  const premium = Random.integer(20, 180);
  const seed = Random.guid().replace(/-/g, '');

  return {
    id: (index + 1).toString(),
    title: `${Random.ctitle(4, 8)} ${Random.pick(['热卖', '新品', '精选'])}`,
    price,
    originalPrice: price + premium,
    sales: Random.integer(200, 2600),
    tags: generateTags(),
    category: Random.pick(CATEGORIES),
    images: Array.from({ length: 3 }, (_, idx) => getImageUrl(`${seed}-${idx}`)),
  };
};

// 使用 Mock.js 动态生成商品数据
export const mockProducts: Product[] = Array.from({ length: PRODUCT_COUNT }, (_, index) =>
  createProduct(index)
);
