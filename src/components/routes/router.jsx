import { createBrowserRouter, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home";
import Login from "../pages/Login";
import ZonesPage from "../admin/ZonesPage";
import AdminRoute from "./AdminRoute";
import AdminLayout from "../layouts/AdminLayout";
import ProductFormPage from "../admin/ProductFormPage";
import ProductsPage from "../admin/ProductsPage";
export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      { path: "login", element: <Login /> },
      
    ],
  },
  {
  path: "/admin",
  element: <AdminRoute />,
  children: [
    {
      element: <AdminLayout />,
      children: [
        { index: true, element: <Navigate to="products" replace /> },
        { path: "products", element: <ProductsPage /> },
        { path: "products/new", element: <ProductFormPage /> },
        { path: "products/:id/edit", element: <ProductFormPage /> },
        { path: "zones", element: <ZonesPage /> },
      ],
    },
  ],
},
]);