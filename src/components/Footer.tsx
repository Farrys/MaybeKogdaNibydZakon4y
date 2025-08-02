import React from 'react';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4">StyleHub</h3>
            <p className="text-gray-300 mb-4">
              Премиальная мода для современных людей. Качество, стиль и индивидуальность в каждой детали.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Быстрые ссылки</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">О нас</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Доставка</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Возврат</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Размерная сетка</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Категории</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Женская одежда</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Мужская одежда</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Обувь</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Аксессуары</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Новинки</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Контакты</h4>
            <div className="space-y-3">
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-2 text-gray-300" />
                <span className="text-gray-300">+7 (495) 123-45-67</span>
              </div>
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-gray-300" />
                <span className="text-gray-300">info@stylehub.ru</span>
              </div>
              <div className="flex items-start">
                <MapPin className="h-4 w-4 mr-2 mt-1 text-gray-300" />
                <span className="text-gray-300">Москва, ул. Тверская, 15<br />ТЦ "Галерея", 2 этаж</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © 2024 StyleHub. Все права защищены. | 
            <a href="#" className="hover:text-white transition-colors ml-1">Политика конфиденциальности</a> | 
            <a href="#" className="hover:text-white transition-colors ml-1">Пользовательское соглашение</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;