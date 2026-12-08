import { Route, Routes } from 'react-router-dom';
import { brandsApi, categoriesApi } from './api/catalog.js';

import StoreLayout from './components/store/StoreLayout.jsx';
import Home from './pages/store/Home.jsx';
import Shop from './pages/store/Shop.jsx';
import ProductDetail from './pages/store/ProductDetail.jsx';
import Cart from './pages/store/Cart.jsx';
import NotFound from './pages/store/NotFound.jsx';

import RequireAuth from './components/admin/RequireAuth.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import Login from './pages/admin/Login.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import ProductList from './pages/admin/ProductList.jsx';
import ProductEditor from './pages/admin/ProductEditor.jsx';
import TaxonomyPage from './pages/admin/TaxonomyPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public storefront */}
      <Route element={<StoreLayout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin */}
      <Route path="admin/login" element={<Login />} />
      <Route path="admin" element={<RequireAuth />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ProductList />} />
          <Route path="products/new" element={<ProductEditor />} />
          <Route path="products/:id/edit" element={<ProductEditor />} />
          <Route
            path="brands"
            element={<TaxonomyPage key="brands" singular="Brand" plural="Brands" api={brandsApi} filterParam="brand" description="Manage the brands you can assign to products." />}
          />
          <Route
            path="categories"
            element={<TaxonomyPage key="categories" singular="Category" plural="Categories" api={categoriesApi} filterParam="category" description="Organise your products into categories shown in the store navigation." />}
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
