import React, { useState } from 'react';
import { ArrowLeft, Heart, Share2, Star, ShoppingBag, Truck, RotateCcw, Shield } from 'lucide-react';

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

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onBack, onAddToCart }) => {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const productImages = product.images || [product.image];
  
  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    if (product.size && product.size.length > 0 && !selectedSize) {
      alert('Пожалуйста, выберите размер');
      return;
    }
    if (product.color && product.color.length > 0 && !selectedColor) {
      alert('Пожалуйста, выберите цвет');
      return;
    }
    onAddToCart({ ...product, quantity, selectedSize, selectedColor });
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к каталогу
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
              <img
                src={productImages[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {productImages.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 ${
                      selectedImage === index ? 'border-black' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex gap-2">
              {product.isNew && (
                <span className="bg-green-100 text-green-800 px-3 py-1 text-sm font-medium rounded-full">
                  NEW
                </span>
              )}
              {product.isSale && (
                <span className="bg-red-100 text-red-800 px-3 py-1 text-sm font-medium rounded-full">
                  -{discountPercentage}%
                </span>
              )}
            </div>

            <div>
              <p className="text-gray-500 mb-2">{product.category}</p>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              
              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm text-gray-600">(124 отзыва)</span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-3xl font-bold text-black">
                  {product.price.toLocaleString('ru-RU')} ₽
                </span>
                {product.originalPrice && (
                  <span className="text-xl text-gray-500 line-through">
                    {product.originalPrice.toLocaleString('ru-RU')} ₽
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <p className="text-gray-700 mb-4">
                {product.description || "Элегантная модель, которая идеально подойдет для создания стильного образа. Высококачественные материалы и безупречная посадка обеспечивают комфорт и уверенность в себе."}
              </p>
            </div>

            {/* Size Selection */}
            {product.size && product.size.length > 0 && (
              <div>
                <h3 className="font-medium mb-3">Размер</h3>
                <div className="grid grid-cols-6 gap-2">
                  {product.size.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 px-3 border rounded text-center ${
                        selectedSize === size
                          ? 'border-black bg-black text-white'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <button className="text-sm text-gray-600 hover:text-black underline mt-2">
                  Таблица размеров
                </button>
              </div>
            )}

            {/* Color Selection */}
            {product.color && product.color.length > 0 && (
              <div>
                <h3 className="font-medium mb-3">Цвет</h3>
                <div className="flex gap-2">
                  {product.color.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded-full border-2 ${
                        selectedColor === color ? 'border-black' : 'border-gray-300'
                      }`}
                      style={{
                        backgroundColor: color === 'black' ? '#000000' :
                                        color === 'white' ? '#ffffff' :
                                        color === 'navy' ? '#001f3f' :
                                        color === 'brown' ? '#8B4513' :
                                        color === 'blue' ? '#0074D9' :
                                        color === 'cream' ? '#F5F5DC' :
                                        color === 'gold' ? '#FFD700' :
                                        color === 'silver' ? '#C0C0C0' : color
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <h3 className="font-medium mb-3">Количество</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:border-gray-400"
                >
                  -
                </button>
                <span className="w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:border-gray-400"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={handleAddToCart}
                className="w-full bg-black text-white py-4 font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingBag className="h-5 w-5" />
                Добавить в корзину
              </button>
              <div className="flex gap-3">
                <button className="flex-1 border border-gray-300 py-3 font-medium hover:border-gray-400 transition-colors flex items-center justify-center gap-2">
                  <Heart className="h-4 w-4" />
                  В избранное
                </button>
                <button className="flex-1 border border-gray-300 py-3 font-medium hover:border-gray-400 transition-colors flex items-center justify-center gap-2">
                  <Share2 className="h-4 w-4" />
                  Поделиться
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="border-t pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-sm">Бесплатная доставка</p>
                    <p className="text-xs text-gray-600">От 5000 ₽</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RotateCcw className="h-5 w-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-sm">Легкий возврат</p>
                    <p className="text-xs text-gray-600">30 дней</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-sm">Гарантия</p>
                    <p className="text-xs text-gray-600">Качество</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;