import './App.css';
import { Routes, Route, useLocation } from 'react-router-dom';

// Layout & Global Components
import Navbar from './components/Navbar';
import CategoryStrip from './components/CategoryStrip';
import Hero from './components/Hero';
import CategoryShelves from './components/CategoryShelves';
import BestSellingSection from './components/BestSellingSection';
import WhyTrustUs from './components/WhyTrustUs';
import SpecialBanners from './components/SpecialBanners';
import CustomFurnitureSection from './components/CustomFurnitureSection';
import Reviews from './components/Reviews';
import ShowroomsSection from './components/ShowroomsSection';
import RealGallerySection from './components/RealGallerySection';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsappButton';
import ScrollToTop from './components/ScrollToTop';
import AIChatbot from './components/AIChatbot';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import AdminPage from './pages/AdminPage';
import WishlistPage from './pages/WishlistPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import OffersPage from './pages/OffersPage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';

function HomePage() {
  return (
    <div className="kanha-page-wrapper">
      <Navbar />
      <Hero />
      <CategoryStrip />
      <CategoryShelves />
      <BestSellingSection />
      <WhyTrustUs />
      <SpecialBanners />
      <CustomFurnitureSection />
      <Reviews />
      <ShowroomsSection />
      <RealGallerySection />
      <Footer />
      <WhatsAppButton />
    </div>
  );
}


function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/offers" element={<OffersPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
      {!isAdmin && <AIChatbot />}
    </>
  );
}

export default App;
