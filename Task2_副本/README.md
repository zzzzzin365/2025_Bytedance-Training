# 电商平台演示项目

这是一个基于 React + TypeScript + Vite 构建的电商平台演示项目，实现了商品列表页和商品详情页的核心功能。

## 功能特性

- ✅ 商品列表展示（支持筛选、排序、分页）
- ✅ 商品详情页（图片画廊、规格选择）
- ✅ 购物车功能（添加、删除、数量调整）
- ✅ 响应式设计（支持桌面、平板、手机）
- ✅ 状态管理（使用 Zustand）
- ✅ 组件化架构

## 技术栈

- **框架**: React 19 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS 4
- **路由**: React Router DOM
- **状态管理**: Zustand
- **图标**: Lucide React
- **工具库**: classnames

## 项目结构

```
src/
├── components/        # 通用组件
│   ├── Button.tsx
│   ├── Layout.tsx
│   ├── Navbar.tsx
│   └── Pagination.tsx
├── features/
│   ├── product/       # 商品相关组件
│   │   ├── ProductCard.tsx
│   │   ├── Filter.tsx
│   │   └── Sort.tsx
│   ├── detail/        # 详情页组件
│   │   ├── Gallery.tsx
│   │   └── SpecSelector.tsx
│   └── cart/          # 购物车组件
│       ├── CartDrawer.tsx
│       └── CartItem.tsx
├── pages/             # 页面组件
│   ├── ProductListPage.tsx
│   └── ProductDetailPage.tsx
├── store/             # Zustand Store
│   ├── useCartStore.ts
│   └── useProductStore.ts
├── mocks/             # Mock 数据
│   └── data.ts
├── types.ts           # 类型定义
└── App.tsx            # 应用入口
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 功能说明

### 商品列表页

- **筛选功能**: 支持按分类和价格区间筛选
- **排序功能**: 支持按销量、价格（升序/降序）排序
- **分页功能**: 支持分页浏览商品
- **响应式布局**: 移动端筛选以抽屉形式展示

### 商品详情页

- **图片画廊**: 支持主图切换和缩略图导航
- **规格选择**: 支持选择尺码和颜色
- **加入购物车**: 选择规格后加入购物车
- **推荐商品**: 展示同分类的其他商品

### 购物车

- **商品管理**: 添加、删除、修改数量
- **价格计算**: 自动计算总价和商品数量
- **抽屉式设计**: 侧边滑出式购物车

## 响应式设计

- **桌面端** (> 768px): 侧边栏筛选 + 网格布局
- **平板端** (768px - 1024px): 自适应布局
- **移动端** (< 768px): 筛选抽屉 + 2列网格

## 开发说明

项目采用组件化开发，遵循以下原则：

1. **组件拆分**: 通用组件、业务组件、页面组件分离
2. **状态管理**: 使用 Zustand 管理全局状态
3. **类型安全**: 完整的 TypeScript 类型定义
4. **代码复用**: 组件高度可复用

## License

MIT
