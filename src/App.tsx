import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

// Lazy load routes for code splitting
const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./pages/About"));
const Chef = lazy(() => import("./pages/Chef"));
const Reservations = lazy(() => import("./pages/Reservations"));
const GiftVouchers = lazy(() => import("./pages/GiftVouchers"));
const Gallery = lazy(() => import("./pages/Gallery"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminMenu = lazy(() => import("./pages/AdminMenu"));
const AdminGallery = lazy(() => import("./pages/AdminGallery"));
const AdminOpeningHours = lazy(() => import("./pages/AdminOpeningHours"));
const AdminGroupReservations = lazy(() => import("./pages/AdminGroupReservations"));
const AdminGiftVouchers = lazy(() => import("./pages/AdminGiftVouchers"));
const AdminGiftVoucherRequests = lazy(() => import("./pages/AdminGiftVoucherRequests"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-lg">Chargement...</div>
        </div>}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/chef" element={<Chef />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/gift-vouchers" element={<GiftVouchers />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/group-reservations" element={<AdminGroupReservations />} />
            <Route path="/admin/menu" element={<AdminMenu />} />
            <Route path="/admin/gallery" element={<AdminGallery />} />
            <Route path="/admin/opening-hours" element={<AdminOpeningHours />} />
            <Route path="/admin/gift-vouchers" element={<AdminGiftVouchers />} />
            <Route path="/admin/gift-voucher-requests" element={<AdminGiftVoucherRequests />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
