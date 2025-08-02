import React, { useState } from 'react';
import AuthProvider from './components/AuthProvider';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import ProductCatalog from './components/ProductCatalog';
import ProductDetail from './components/ProductDetail';
import ShoppingCart from './components/ShoppingCart';
import UserProfile from './components/UserProfile';
import ContactPage from './components/ContactPage';
import AdminPanel from './components/AdminPanel';
import CheckoutForm from './components/CheckoutForm';

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  isNew?: boolean;
  isSale?: boolean;
  size?: string[];
  color?: string[];
  description?: string;
  features?: string[];
  images?: string[];
}

interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentCategory, setCurrentCategory] = useState<string | undefined>();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    setCurrentCategory(page === 'catalog' ? undefined : page);
    setSelectedProduct(null);
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setCurrentPage('product-detail');
  };

  const handleAddToCart = (product: Product & { quantity?: number; selectedSize?: string; selectedColor?: string }) => {
    const quantity = product.quantity || 1;
    const cartItem: CartItem = {
      ...product,
      quantity,
      selectedSize: product.selectedSize,
      selectedColor: product.selectedColor
    };

    setCartItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(item => 
        item.id === product.id && 
        item.selectedSize === product.selectedSize && 
        item.selectedColor === product.selectedColor
      );

      if (existingItemIndex >= 0) {
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += quantity;
        return updatedItems;
      } else {
        return [...prevItems, cartItem];
      }
    });

    alert('Товар добавлен в корзину!');
  };

  const handleUpdateCartQuantity = (id: number, quantity: number) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveFromCart = (id: number) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  const handleBackNavigation = () => {
    if (currentPage === 'product-detail') {
      setCurrentPage(currentCategory ? currentCategory : 'catalog');
      setSelectedProduct(null);
    } else {
      setCurrentPage('home');
    }
  };

  const handleSearchToggle = () => {
    setIsSearchOpen(!isSearchOpen);
  };

  const cartItemsCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onProductClick={handleProductClick}
          />
        );
      case 'catalog':
      case 'women':
      case 'men':
      case 'accessories':
        return (
          <ProductCatalog
            onAddToCart={handleAddToCart}
            onProductClick={handleProductClick}
            category={currentPage === 'catalog' ? undefined : currentPage}
          />
        );
      case 'product-detail':
        return selectedProduct ? (
          <ProductDetail
            product={selectedProduct}
            onBack={handleBackNavigation}
            onAddToCart={handleAddToCart}
          />
        ) : null;
      case 'cart':
        return (
          <ShoppingCart
            cartItems={cartItems}
            onBack={handleBackNavigation}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            onNavigate={handleNavigate}
            onCheckout={() => setCurrentPage('checkout')}
          />
        );
      case 'checkout':
        return (
          <CheckoutForm
            cartItems={cartItems}
            onBack={() => setCurrentPage('cart')}
            onSuccess={() => {
              setCartItems([]);
              setCurrentPage('home');
            }}
          />
        );
      case 'profile':
        return <UserProfile onBack={handleBackNavigation} />;
      case 'contact':
        return <ContactPage onBack={handleBackNavigation} />;
      case 'admin':
        return <AdminPanel onBack={handleBackNavigation} />;
      default:
        return (
          <HomePage
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onProductClick={handleProductClick}
          />
        );
    }
  };

  return (
    <AuthProvider>
    <div className="min-h-screen flex flex-col">
      <Header
        cartItemsCount={cartItemsCount}
        onNavigate={handleNavigate}
        onSearchToggle={handleSearchToggle}
      />
      <main className="flex-1">
        {renderPage()}
      </main>
      <Footer />
    </div>
    </AuthProvider>
  );
}

export default App;