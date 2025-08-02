import React, { useState } from 'react';
import { Filter, Grid, List } from 'lucide-react';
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
  size?: string[];
  color?: string[];
}

interface ProductCatalogProps {
  onAddToCart: (product: Product) => void;
  onProductClick: (product: Product) => void;
  category?: string;
}

const ProductCatalog: React.FC<ProductCatalogProps> = ({ onAddToCart, onProductClick, category }) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('name');
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  const allProducts: Product[] = [
    {
      id: 1,
      name: "Элегантное черное платье",
      price: 8900,
      originalPrice: 12900,
      image: "https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Женская одежда",
      isSale: true,
      size: ['S', 'M', 'L'],
      color: ['black']
    },
    {
      id: 2,
      name: "Классический мужской костюм",
      price: 24900,
      image: "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Мужская одежда",
      isNew: true,
      size: ['M', 'L', 'XL'],
      color: ['navy', 'black']
    },
    {
      id: 3,
      name: "Кожаная сумка премиум",
      price: 15900,
      image: "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Аксессуары",
      color: ['brown', 'black']
    },
    {
      id: 4,
      name: "Стильные кроссовки",
      price: 12900,
      originalPrice: 16900,
      image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Обувь",
      isSale: true,
      size: ['38', '39', '40', '41', '42'],
      color: ['white', 'black']
    },
    {
      id: 5,
      name: "Шелковая блузка",
      price: 6900,
      image: "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Женская одежда",
      size: ['XS', 'S', 'M', 'L'],
      color: ['white', 'cream']
    },
    {
      id: 6,
      name: "Джинсы slim fit",
      price: 7900,
      image: "https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Мужская одежда",
      size: ['30', '32', '34', '36'],
      color: ['blue', 'black']
    },
    {
      id: 7,
      name: "Кожаные ботинки",
      price: 18900,
      image: "https://images.pexels.com/photos/1240892/pexels-photo-1240892.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Обувь",
      size: ['39', '40', '41', '42', '43'],
      color: ['brown', 'black']
    },
    {
      id: 8,
      name: "Часы классические",
      price: 22900,
      originalPrice: 28900,
      image: "https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=800",
      category: "Аксессуары",
      isSale: true,
      color: ['gold', 'silver']
    }
  ];

  const categories = ['Женская одежда', 'Мужская одежда', 'Обувь', 'Аксессуары'];
  const sizes = ['XS', 'S', 'M', 'L', 'XL', '30', '32', '34', '36', '38', '39', '40', '41', '42', '43'];

  const getFilteredProducts = () => {
    let filtered = allProducts;

    // Filter by category if specified
    if (category) {
      const categoryMap: { [key: string]: string } = {
        'women': 'Женская одежда',
        'men': 'Мужская одежда',
        'accessories': 'Аксессуары'
      };
      const targetCategory = categoryMap[category];
      if (targetCategory) {
        filtered = filtered.filter(product => product.category === targetCategory);
      }
    }

    // Filter by selected categories
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(product => selectedCategories.includes(product.category));
    }

    // Filter by price range
    filtered = filtered.filter(product => 
      product.price >= priceRange[0] && product.price <= priceRange[1]
    );

    // Filter by selected sizes
    if (selectedSizes.length > 0) {
      filtered = filtered.filter(product => 
        product.size && product.size.some(size => selectedSizes.includes(size))
      );
    }

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return filtered;
  };

  const filteredProducts = getFilteredProducts();

  const getCategoryTitle = () => {
    const categoryMap: { [key: string]: string } = {
      'women': 'Женская одежда',
      'men': 'Мужская одежда',
      'accessories': 'Аксессуары'
    };
    return category ? categoryMap[category] || 'Каталог' : 'Каталог товаров';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{getCategoryTitle()}</h1>
          <p className="text-gray-600">
            Найдено товаров: {filteredProducts.length}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Фильтры</h3>
                <button
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="lg:hidden"
                >
                  <Filter className="h-5 w-5" />
                </button>
              </div>

              <div className={`space-y-6 ${isFilterOpen ? 'block' : 'hidden lg:block'}`}>
                {/* Categories */}
                {!category && (
                  <div>
                    <h4 className="font-medium mb-3">Категории</h4>
                    <div className="space-y-2">
                      {categories.map((cat) => (
                        <label key={cat} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(cat)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedCategories([...selectedCategories, cat]);
                              } else {
                                setSelectedCategories(selectedCategories.filter(c => c !== cat));
                              }
                            }}
                            className="mr-2"
                          />
                          {cat}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Price Range */}
                <div>
                  <h4 className="font-medium mb-3">Цена</h4>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max="50000"
                      step="1000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>{priceRange[0].toLocaleString()} ₽</span>
                      <span>{priceRange[1].toLocaleString()} ₽</span>
                    </div>
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <h4 className="font-medium mb-3">Размеры</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => {
                          if (selectedSizes.includes(size)) {
                            setSelectedSizes(selectedSizes.filter(s => s !== size));
                          } else {
                            setSelectedSizes([...selectedSizes, size]);
                          }
                        }}
                        className={`py-1 px-2 text-sm border rounded ${
                          selectedSizes.includes(size)
                            ? 'border-black bg-black text-white'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="name">По названию</option>
                  <option value="price-low">Цена: по возрастанию</option>
                  <option value="price-high">Цена: по убыванию</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-black text-white' : 'text-gray-600'}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-black text-white' : 'text-gray-600'}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Products */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">Товары не найдены</p>
                <p className="text-gray-400 mt-2">Попробуйте изменить параметры фильтрации</p>
              </div>
            ) : (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                  : 'grid-cols-1'
              }`}>
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={onAddToCart}
                    onProductClick={onProductClick}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCatalog;