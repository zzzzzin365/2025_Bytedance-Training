// 引入 react-router-dom 库提供的路由组件
// BrowserRouter: 路由容器，使用 HTML5 History API
// Routes: 路由组，用于包裹多个 Route
// Route: 定义单个路由规则
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// 引入我们自己创建的组件
import { Layout } from './components/Layout'; // 页面整体布局组件
import { CartDrawer } from './features/cart/CartDrawer'; // 购物车抽屉组件
import { ProductListPage } from './pages/ProductListPage'; // 商品列表页面
import { ProductDetailPage } from './pages/ProductDetailPage'; // 商品详情页面

// 定义 App 组件，这是我们自己创建的函数组件
function App() {
  return (
    // <BrowserRouter> 是 react-router-dom 库提供的组件，必须包裹在最外层以启用路由功能
    <BrowserRouter>
      {/* <Layout> 是我们自己创建的组件，用于统一页面的头部、底部等公共结构 */}
      <Layout>
        {/* <Routes> 是 react-router-dom 库提供的组件，用于匹配当前的 URL 并显示对应的组件 */}
        <Routes>
          {/* <Route> 是 react-router-dom 库提供的组件，定义路径和组件的对应关系 */}
          {/* path="/" 表示根路径（首页），element={<ProductListPage />} 表示在该路径下显示商品列表页 */}
          <Route path="/" element={<ProductListPage />} />
          
          {/* path="/product/:id" 表示动态路径，:id 是参数（例如 /product/123），对应商品详情页 */}
          <Route path="/product/:id" element={<ProductDetailPage />} />
        </Routes>
        
        {/* <CartDrawer> 是我们自己创建的组件，购物车抽屉，放在这里可以在任何页面都能打开 */}
        <CartDrawer />
      </Layout>
    </BrowserRouter>
  );
}

// 导出 App 组件，供 main.tsx 使用 (JavaScript/ES6 模块标准)
export default App;
