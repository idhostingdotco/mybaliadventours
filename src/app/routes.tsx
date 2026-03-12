import React from "react";
import { createBrowserRouter, Navigate } from "react-router";
import HomePage from "./pages/HomePage";
import TourListPage from "./pages/TourListPage";
import TourDetailPage from "./pages/TourDetailPage";
import ComparePage from "./pages/ComparePage";
import BookingPage from "./pages/BookingPage";
import BookingSuccessPage from "./pages/BookingSuccessPage";
import BookingAddonsPage from "./pages/BookingAddonsPage";
import BookingCustomerPage from "./pages/BookingCustomerPage";
import BookingPaymentPage from "./pages/BookingPaymentPage";
import BlogListPage from "./pages/BlogListPage";
import BlogDetailPage from "./pages/BlogDetailPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/admin/LoginPage";
import DashboardPage from "./pages/admin/DashboardPage";
import ToursPage from "./pages/admin/ToursPage";
import TourFormPage from "./pages/admin/TourFormPage";
import BookingsPage from "./pages/admin/BookingsPage";
import ReviewsPage from "./pages/admin/ReviewsPage";
import PaymentSettingsPage from "./pages/admin/PaymentSettingsPage";
import BlogsManagementPage from "./pages/admin/BlogsManagementPage";
import BlogFormPage from "./pages/admin/BlogFormPage";
import UsersPage from "./pages/admin/UsersPage";
import AvailabilityCalendarPage from "./pages/admin/AvailabilityCalendarPage";
import AddonsManagementPage from "./pages/admin/AddonsManagementPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import CommunicationsPage from "./pages/admin/CommunicationsPage";
import SiteSettingsPage from "./pages/admin/SiteSettingsPage";
import ScheduleCalendarPage from "./pages/admin/ScheduleCalendarPage";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";

// Customer pages
import CustomerRegisterPage from "./pages/customer/RegisterPage";
import CustomerLoginPage from "./pages/customer/LoginPage";
import CustomerForgotPasswordPage from "./pages/customer/ForgotPasswordPage";
import CustomerResetPasswordPage from "./pages/customer/ResetPasswordPage";
import CustomerDashboardPage from "./pages/customer/DashboardPage";
import CustomerBookingsPage from "./pages/customer/BookingsPage";
import CustomerWishlistPage from "./pages/customer/WishlistPage";
import CustomerProfilePage from "./pages/customer/ProfilePage";
import { ProtectedCustomerRoute } from "./components/customer/ProtectedCustomerRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: HomePage,
  },
  {
    path: "/tour",
    Component: TourListPage,
  },
  {
    path: "/tour/:tourId",
    Component: TourDetailPage,
  },
  {
    path: "/compare",
    Component: ComparePage,
  },
  {
    path: "/booking/:tourId",
    Component: BookingPage,
  },
  {
    path: "/booking/:tourId/addons",
    Component: BookingAddonsPage,
  },
  {
    path: "/booking/:tourId/customer",
    Component: BookingCustomerPage,
  },
  {
    path: "/booking/:tourId/payment",
    Component: BookingPaymentPage,
  },
  {
    path: "/booking-success/:bookingId",
    Component: BookingSuccessPage,
  },
  {
    path: "/blog",
    Component: BlogListPage,
  },
  {
    path: "/blog/:slug",
    Component: BlogDetailPage,
  },
  {
    path: "/about",
    Component: AboutPage,
  },
  {
    path: "/contact",
    Component: ContactPage,
  },
  {
    path: "/privacy",
    Component: PrivacyPage,
  },
  {
    path: "/terms",
    Component: TermsPage,
  },
  // Admin routes
  {
    path: "/admin",
    element: <Navigate to="/admin/login" replace />,
  },
  {
    path: "/admin/",
    element: <Navigate to="/admin/login" replace />,
  },
  {
    path: "/admin/login",
    Component: LoginPage,
  },
  {
    path: "/admin/dashboard",
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/tours",
    element: (
      <ProtectedRoute>
        <ToursPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/tours/new",
    element: (
      <ProtectedRoute>
        <TourFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/tours/edit/:id",
    element: (
      <ProtectedRoute>
        <TourFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/bookings",
    element: (
      <ProtectedRoute>
        <BookingsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/reviews",
    element: (
      <ProtectedRoute>
        <ReviewsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/payment-settings",
    element: (
      <ProtectedRoute>
        <PaymentSettingsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/blogs",
    element: (
      <ProtectedRoute>
        <BlogsManagementPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/blogs/new",
    element: (
      <ProtectedRoute>
        <BlogFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/blogs/edit/:id",
    element: (
      <ProtectedRoute>
        <BlogFormPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/users",
    element: (
      <ProtectedRoute>
        <UsersPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/tours/:tourId/availability",
    element: (
      <ProtectedRoute>
        <AvailabilityCalendarPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/addons",
    element: (
      <ProtectedRoute>
        <AddonsManagementPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/analytics",
    element: (
      <ProtectedRoute>
        <AnalyticsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/communications",
    element: (
      <ProtectedRoute>
        <CommunicationsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/site-settings",
    element: (
      <ProtectedRoute>
        <SiteSettingsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/schedule-calendar",
    element: (
      <ProtectedRoute>
        <ScheduleCalendarPage />
      </ProtectedRoute>
    ),
  },
  // Customer routes
  {
    path: "/customer/register",
    Component: CustomerRegisterPage,
  },
  {
    path: "/customer/login",
    Component: CustomerLoginPage,
  },
  {
    path: "/customer/forgot-password",
    Component: CustomerForgotPasswordPage,
  },
  {
    path: "/customer/reset-password",
    Component: CustomerResetPasswordPage,
  },
  {
    path: "/customer/dashboard",
    element: (
      <ProtectedCustomerRoute>
        <CustomerDashboardPage />
      </ProtectedCustomerRoute>
    ),
  },
  {
    path: "/customer/bookings",
    element: (
      <ProtectedCustomerRoute>
        <CustomerBookingsPage />
      </ProtectedCustomerRoute>
    ),
  },
  {
    path: "/customer/wishlist",
    element: (
      <ProtectedCustomerRoute>
        <CustomerWishlistPage />
      </ProtectedCustomerRoute>
    ),
  },
  {
    path: "/customer/profile",
    element: (
      <ProtectedCustomerRoute>
        <CustomerProfilePage />
      </ProtectedCustomerRoute>
    ),
  },
  // 404 - Must be last
  {
    path: "*",
    Component: NotFoundPage,
  },
]);