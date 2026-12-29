import { createBrowserRouter, Navigate } from "react-router-dom";
import PageHead from "../components/shared/PageHead";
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
import Blog from "../Blog/Blog";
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

// Renders default route meta before the page so dynamic <PageHead /> inside a page overrides it
const withHead = (element, head) => (
  <>
    <PageHead {...head} />
    {element}
  </>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: withHead(<Home />, {
          title: "Nature's Dairy | Pure, Farm-Fresh Cow Milk in Dhaka",
          description:
            "Order 100% pure, preservative-free raw cow milk collected fresh daily from healthy pasture-raised cows and delivered to your doorstep.",
        }),
      },
      {
        path: "login",
        element: withHead(<Login />, {
          title: "Login",
          description: "Sign in to manage your Nature's Dairy orders and milk subscriptions.",
          noIndex: true,
        }),
      },
      {
        path: "register",
        element: withHead(<Register />, {
          title: "Create Account",
          description: "Create a free Nature's Dairy account to subscribe to fresh daily cow milk.",
          noIndex: true,
        }),
      },
      {
        path: "products",
        element: withHead(<Products />, {
          title: "Fresh Dairy Products",
          description:
            "Shop pure cow milk packs and natural farm-fresh dairy products with nationwide Cash on Delivery.",
        }),
      },
      {
        path: "products/:slug",
        element: withHead(<ProductDetails />, {
          title: "Product Details",
          type: "product",
        }),
      },
      {
        path: "blog",
        element: withHead(<Blog />, {
          title: "Dairy Blog & Nutrition Tips",
          description:
            "Read stories from our farm, fresh cow milk guides, and healthy nutrition tips from Nature's Dairy.",
        }),
      },
      {
        path: "blog/:slug",
        element: withHead(<Blog />, {
          title: "Blog Article",
          type: "article",
        }),
      },
      {
        path: "about",
        element: withHead(<About />, {
          title: "About Us",
          description:
            "Learn about Nature's Dairy farm, our pasture-raised cows, hygiene standards, and daily fresh milking promise.",
        }),
      },
      {
        path: "contacts",
        element: withHead(<Contacts />, {
          title: "Contact Us",
          description:
            "Reach Nature's Dairy at 147/D Green Road, Dhaka for delivery zone checks, bulk orders, or subscription support.",
        }),
      },
      {
        path: "cart",
        element: withHead(<Cart />, {
          title: "Your Cart",
          description: "Review your selected Nature's Dairy products before checkout.",
          noIndex: true,
        }),
      },
      {
        path: "checkout",
        element: withHead(<Checkout />, {
          title: "Checkout",
          description: "Complete your Nature's Dairy order with Cash on Delivery.",
          noIndex: true,
        }),
      },
      {
        path: "order-success",
        element: withHead(<OrderSuccess />, {
          title: "Order Confirmed",
          description: "Thank you for ordering from Nature's Dairy.",
          noIndex: true,
        }),
      },
      {
        path: "track-order",
        element: withHead(<TrackOrder />, {
          title: "Track Order",
          description: "Track your Nature's Dairy order using your order number and phone number.",
          noIndex: true,
        }),
      },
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
          {
            path: "products",
            element: withHead(<ProductsPage />, {
              title: "Admin — Products",
              noIndex: true,
            }),
          },
          {
            path: "products/new",
            element: withHead(<ProductFormPage />, {
              title: "Admin — Add Product",
              noIndex: true,
            }),
          },
          {
            path: "products/:id/edit",
            element: withHead(<ProductFormPage />, {
              title: "Admin — Edit Product",
              noIndex: true,
            }),
          },
          {
            path: "blog",
            element: withHead(<AdminBlog />, {
              title: "Admin — Blog",
              noIndex: true,
            }),
          },
          {
            path: "zones",
            element: withHead(<ZonesPage />, {
              title: "Admin — Delivery Zones",
              noIndex: true,
            }),
          },
          {
            path: "orders",
            element: withHead(<OrdersPage />, {
              title: "Admin — Orders",
              noIndex: true,
            }),
          },
          {
            path: "subscriptions",
            element: withHead(<SubscriptionsPage />, {
              title: "Admin — Subscriptions",
              noIndex: true,
            }),
          },
          {
            path: "deliveries",
            element: withHead(<DeliveriesPage />, {
              title: "Admin — Deliveries",
              noIndex: true,
            }),
          },
          {
            path: "invoices",
            element: withHead(<InvoicesPage />, {
              title: "Admin — Invoices",
              noIndex: true,
            }),
          },
          {
            path: "settings",
            element: withHead(<SettingsPage />, {
              title: "Admin — Settings",
              noIndex: true,
            }),
          },
        ],
      },
    ],
  },
  {
    element: <PrivateRoute />, // login lagbe
    children: [
      {
        path: "subscribe",
        element: withHead(<Subscribe />, {
          title: "Monthly Milk Subscription",
          description:
            "Customize your daily quantity, delivery days, and slot for fresh morning cow milk delivery.",
          noIndex: true,
        }),
      },
      {
        path: "account",
        element: <AccountLayout />,
        children: [
          { index: true, element: <Navigate to="subscriptions" replace /> },
          {
            path: "subscriptions",
            element: withHead(<MySubscriptions />, {
              title: "My Subscriptions",
              noIndex: true,
            }),
          },
          {
            path: "invoices",
            element: withHead(<MyInvoices />, {
              title: "My Invoices",
              noIndex: true,
            }),
          },
          {
            path: "orders",
            element: withHead(<MyOrders />, {
              title: "My Orders",
              noIndex: true,
            }),
          },
          {
            path: "addresses",
            element: withHead(<MyAddresses />, {
              title: "My Addresses",
              noIndex: true,
            }),
          },
          {
            path: "profile",
            element: withHead(<MyProfile />, {
              title: "My Profile",
              noIndex: true,
            }),
          },
        ],
      },
    ],
  },
]);