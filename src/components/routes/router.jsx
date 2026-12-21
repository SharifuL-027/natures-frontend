import { createBrowserRouter, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home";
import Login from "../pages/Login";
import ZonesPage from "../admin/ZonesPage";
import AdminRoute from "./AdminRoute";
import AdminLayout from "../layouts/AdminLayout";
import ProductFormPage from "../admin/ProductFormPage";
import ProductsPage from "../admin/ProductsPage";
import OrdersPage from "../admin/OrdersPage";
import DeliveriesPage from "../admin/DeliveriesPage";
import SubscriptionsPage from "../admin/SubscriptionsPage";
import InvoicesPage from "../admin/InvoicesPage";
import AdminBlog from "../admin/AdminBlog";
import Register from "../pages/Register";
import Products from "../pages/Products";
import ProductDetails from "../pages/ProductDetails";
import Blog from "../Blog/Blog"
import About from "../about/About";
import Contacts from "../contact/Contacts";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import OrderSuccess from "../pages/OrderSuccess";
import TrackOrder from "../pages/TrackOrder";
import SettingsPage from "../admin/SettingsPage";
import PrivateRoute from "./PrivateRoute";
import Subscribe from "../pages/Subscribe";
import AccountLayout from "../account/AccountLayout";
import MySubscriptions from "../account/MySubscriptions";
import MyInvoices from "../account/MyInvoices";
import MyOrders from "../account/MyOrders";
import MyAddresses from "../account/MyAddresses";
import MyProfile from "../account/MyProfile";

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
      { path: "register", element: <Register /> },
      { path: "products", element: <Products /> },
      { path: "products/:slug", element: <ProductDetails /> },
      { path: "blog", element: <Blog /> },
      { path: "blog/:slug", element: <Blog /> },
      { path: "about", element: <About /> }, 
      { path: "contacts", element: <Contacts/> },
      { path: "cart", element: <Cart /> },
      { path: "checkout", element: <Checkout /> },
      { path: "order-success", element: <OrderSuccess /> },
      { path: "track-order", element: <TrackOrder /> }, 
          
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
        { path: "blog", element: <AdminBlog /> },
        { path: "zones", element: <ZonesPage /> },
        { path: "orders", element: <OrdersPage /> },
        { path: "subscriptions", element: <SubscriptionsPage /> },
        { path: "deliveries", element: <DeliveriesPage /> },
        { path: "invoices", element: <InvoicesPage /> },
        { path: "settings", element: <SettingsPage /> },
      ],
    },
  ],
},
{
  element: <PrivateRoute />,          // login lagbe
  children: [
    { path: "subscribe", element: <Subscribe /> },
    {
      path: "account",
      element: <AccountLayout />,
      children: [
        { index: true, element: <Navigate to="subscriptions" replace /> },
        { path: "subscriptions", element: <MySubscriptions /> },
        { path: "invoices", element: <MyInvoices /> },
        { path: "orders", element: <MyOrders /> },
        { path: "addresses", element: <MyAddresses /> },
        { path: "profile", element: <MyProfile /> },
      ],
    },
  ],
},
]);