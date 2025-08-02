import React, { useState } from 'react';
import { ShoppingBag, User, Search, Menu, X, Heart } from 'lucide-react';

interface HeaderProps {
  cartItemsCount: number;
  onNavigate: (page: string) => void;
  onSearchToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ cartItemsCount, onNavigate, onSearchToggle }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleSearchToggle = () => {
    setIsSearchOpen(!isSearchOpen);
    onSearchToggle();
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <button
              onClick={() => onNavigate('home')}
              className="text-2xl font-bold text-black hover:text-gray-700 transition-colors"
            >
              StyleHub
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:block">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => onNavigate('catalog')}
                className="text-gray-700 hover:text-black transition-colors font-medium"
              >
                Каталог
              </button>
              <button
                onClick={() => onNavigate('women')}
                className="text-gray-700 hover:text-black transition-colors font-medium"
              >
                Женщинам
              </button>
              <button
                onClick={() => onNavigate('men')}
                className="text-gray-700 hover:text-black transition-colors font-medium"
              >
                Мужчинам
              </button>
              <button
                onClick={() => onNavigate('accessories')}
                className="text-gray-700 hover:text-black transition-colors font-medium"
              >
                Аксессуары
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="text-gray-700 hover:text-black transition-colors font-medium"
              >
                Контакты
              </button>
              <button
                onClick={() => onNavigate('admin')}
                className="text-gray-700 hover:text-black transition-colors font-medium"
              >
                Admin
              </button>
            </div>
          </nav>

          {/* Icons */}
          <div className="flex items-center space-x-4">
            <button
              onClick={handleSearchToggle}
              className="p-2 text-gray-700 hover:text-black transition-colors"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              onClick={() => onNavigate('profile')}
              className="p-2 text-gray-700 hover:text-black transition-colors"
            >
              <User className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-700 hover:text-black transition-colors">
              <Heart className="h-5 w-5" />
            </button>
            <button
              onClick={() => onNavigate('cart')}
              className="p-2 text-gray-700 hover:text-black transition-colors relative"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-700 hover:text-black transition-colors"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {isSearchOpen && (
          <div className="py-4 border-t border-gray-100">
            <div className="relative">
              <input
                type="text"
                placeholder="Поиск товаров..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>
          </div>
        )}

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4">
            <div className="flex flex-col space-y-4">
              <button
                onClick={() => { onNavigate('catalog'); setIsMenuOpen(false); }}
                className="text-left text-gray-700 hover:text-black transition-colors font-medium"
              >
                Каталог
              </button>
              <button
                onClick={() => { onNavigate('women'); setIsMenuOpen(false); }}
                className="text-left text-gray-700 hover:text-black transition-colors font-medium"
              >
                Женщинам
              </button>
              <button
                onClick={() => { onNavigate('men'); setIsMenuOpen(false); }}
                className="text-left text-gray-700 hover:text-black transition-colors font-medium"
              >
                Мужчинам
              </button>
              <button
                onClick={() => { onNavigate('accessories'); setIsMenuOpen(false); }}
                className="text-left text-gray-700 hover:text-black transition-colors font-medium"
              >
                Аксессуары
              </button>
              <button
                onClick={() => { onNavigate('contact'); setIsMenuOpen(false); }}
                className="text-left text-gray-700 hover:text-black transition-colors font-medium"
              >
                Контакты
              </button>
              <button
                onClick={() => { onNavigate('admin'); setIsMenuOpen(false); }}
                className="text-left text-gray-700 hover:text-black transition-colors font-medium"
              >
                Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;