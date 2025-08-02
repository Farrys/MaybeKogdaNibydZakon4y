import React from 'react';
import { ArrowRight, Star, Truck, RotateCcw, Shield } from 'lucide-react';
import ProductCard from './ProductCard';

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  isNew?: boolean;
  isSale?: boolean;
}

interface HomePageProps {
  onNavigate: (page: string) => void;
  onAddToCart: (product: Product) => void;
  onProductClick: (product: Product) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate, onAddToCart, onProductClick }) => {
  const featuredProducts: Product[] = [
    {
      id: 1,
      name: "Элегантное черное платье",
      price: 8900,
      originalPrice: 12900,
      image: "https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Женская одежда",
      isSale: true
    },
    {
      id: 2,
      name: "Классический мужской костюм",
      price: 24900,
      image: "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Мужская одежда",
      isNew: true
    },
    {
      id: 3,
      name: "Кожаная сумка премиум",
      price: 15900,
      image: "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Аксессуары"
    },
    {
      id: 4,
      name: "Стильные кроссовки",
      price: 12900,
      originalPrice: 16900,
      image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Обувь",
      isSale: true
    }
  ];

  const categories = [
    {
      id: 1,
      name: "Женская одежда",
      image: "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800",
      route: "women"
    },
    {
      id: 2,
      name: "Мужская одежда",
      image: "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800",
      route: "men"
    },
    {
      id: 3,
      name: "Аксессуары",
      image: "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800",
      route: "accessories"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-r from-black to-gray-800">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=1920')"
          }}
        ></div>
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Стиль, который <br />
            <span className="text-yellow-400">вдохновляет</span>
          </h1>
          <p className="text-xl mb-8 text-gray-200">
            Откройте для себя коллекцию премиальной моды, где каждая деталь создана для того, чтобы подчеркнуть вашу индивидуальность
          </p>
          <button
            onClick={() => onNavigate('catalog')}
            className="bg-white text-black px-8 py-4 font-semibold hover:bg-gray-100 transition-all duration-300 flex items-center gap-2 mx-auto group"
          >
            Смотреть коллекцию
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Категории</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Исследуйте наши тщательно отобранные коллекции для любого случая и стиля
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((category) => (
              <div
                key={category.id}
                onClick={() => onNavigate(category.route)}
                className="relative group cursor-pointer overflow-hidden rounded-lg shadow-lg h-80"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-50 transition-all duration-300"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <h3 className="text-white text-2xl font-bold text-center">
                    {category.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Рекомендуемые товары</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Специально отобранные для вас лучшие предложения из нашей коллекции
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onProductClick={onProductClick}
              />
            ))}
          </div>
          <div className="text-center mt-12">
            <button
              onClick={() => onNavigate('catalog')}
              className="bg-black text-white px-8 py-3 font-semibold hover:bg-gray-800 transition-colors"
            >
              Посмотреть все товары
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-black text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Бесплатная доставка</h3>
              <p className="text-gray-600">При заказе от 5000 ₽</p>
            </div>
            <div className="text-center">
              <div className="bg-black text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Легкий возврат</h3>
              <p className="text-gray-600">30 дней на возврат</p>
            </div>
            <div className="text-center">
              <div className="bg-black text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Гарантия качества</h3>
              <p className="text-gray-600">Только премиальные бренды</p>
            </div>
            <div className="text-center">
              <div className="bg-black text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Персональный сервис</h3>
              <p className="text-gray-600">Индивидуальный подход</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-black text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Будьте в курсе новинок</h2>
          <p className="text-gray-300 mb-8">
            Подпишитесь на нашу рассылку и получайте информацию о новых коллекциях и эксклюзивных предложениях
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Ваш email"
              className="flex-1 px-4 py-3 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <button className="bg-yellow-400 text-black px-6 py-3 font-semibold rounded-md hover:bg-yellow-300 transition-colors">
              Подписаться
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;