import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import CustomCursor from './components/CustomCursor/CustomCursor';
import BookingOverlay from './components/BookingOverlay/BookingOverlay';
import BagDrawer from './components/Shop/BagDrawer';
import { BagProvider } from './context/BagContext';
import { BookingProvider } from './context/BookingContext';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import PortfolioPage from './pages/PortfolioPage';
import ShopPage from './pages/ShopPage';
import WhyVelvePage from './pages/WhyVelvePage';
import ContactPage from './pages/ContactPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <BagProvider>
        <BookingProvider>
          <CustomCursor />
          <ScrollToTop />
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/lookbook" element={<PortfolioPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/why-velve" element={<WhyVelvePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
          <BagDrawer />
          <BookingOverlay />
        </BookingProvider>
      </BagProvider>
    </BrowserRouter>
  );
}
