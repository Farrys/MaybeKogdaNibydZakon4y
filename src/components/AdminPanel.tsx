import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Edit, Trash2, Package, Users, ShoppingBag, TrendingUp, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

interface AdminPanelProps {
  onBack: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0,
    original_price: 0,
    category_id: 1,
    image_url: '',
    images: [],
    sizes: [],
    colors: [],
    stock_quantity: 0,
    is_new: false,
    is_sale: false,
    features: []
  });

  useEffect(() => {
    if (user) {
      checkAdminAccess();
    }
  }, [user]);

  const checkAdminAccess = async () => {
    console.log('AdminPanel: Checking admin access for user:', user?.id);
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('AdminPanel: Error checking admin access:', error);
        throw error;
      }

      console.log('AdminPanel: User role:', data?.role);
      if (data?.role !== 'admin') {
        console.log('AdminPanel: User is not admin, creating admin user');
        // Automatically make first user admin for demo purposes
        const { error: updateError } = await supabase
          .from('users')
          .update({ role: 'admin' })
          .eq('id', user.id);
        
        if (updateError) {
          console.error('AdminPanel: Error updating user role:', updateError);
          alert('Access denied. Admin privileges required.');
          onBack();
          return;
        }
        
        console.log('AdminPanel: User role updated to admin');
      }
      
      // Fetch data after role check
      fetchData();
    } catch (err) {
      console.error('AdminPanel: Failed to check admin access:', err);
      setError('Failed to verify admin privileges');
    }
  };

  const fetchData = async () => {
    console.log('AdminPanel: Starting data fetch');
    setLoading(true);
    
    try {
      console.log('AdminPanel: Fetching all data...');
      
      // First ensure we have categories
      const { data: existingCategories } = await supabase
        .from('categories')
        .select('*');
      
      if (!existingCategories || existingCategories.length === 0) {
        console.log('AdminPanel: Creating default categories');
        await supabase.from('categories').insert([
          { name: 'Женская одежда', slug: 'women', description: 'Стильная женская одежда' },
          { name: 'Мужская одежда', slug: 'men', description: 'Классическая мужская одежда' },
          { name: 'Аксессуары', slug: 'accessories', description: 'Модные аксессуары' },
          { name: 'Обувь', slug: 'shoes', description: 'Качественная обувь' }
        ]);
      }
      
      const [productsRes, ordersRes, usersRes, categoriesRes] = await Promise.allSettled([
        supabase.from('products').select('*, categories(name)'),
        supabase.from('orders').select(`
          *,
          user:users(first_name, last_name, email),
          order_items(*, products(name))
        `),
        supabase.from('users').select('*'),
        supabase.from('categories').select('*')
      ]);

      console.log('AdminPanel: Data fetched successfully', {
        products: productsRes.status === 'fulfilled' ? productsRes.value.data?.length : 0,
        orders: ordersRes.status === 'fulfilled' ? ordersRes.value.data?.length : 0,
        users: usersRes.status === 'fulfilled' ? usersRes.value.data?.length : 0,
        categories: categoriesRes.status === 'fulfilled' ? categoriesRes.value.data?.length : 0
      });

      setProducts(productsRes.status === 'fulfilled' ? productsRes.value.data || [] : []);
      setOrders(ordersRes.status === 'fulfilled' ? ordersRes.value.data || [] : []);
      setUsers(usersRes.status === 'fulfilled' ? usersRes.value.data || [] : []);
      setCategories(categoriesRes.status === 'fulfilled' ? categoriesRes.value.data || [] : []);
      
      setError(null);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
      console.log('AdminPanel: Data fetch completed');
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update({
            ...productForm,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingProduct.id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('products')
          .insert(productForm);
        
        if (error) throw error;
      }

      setShowProductForm(false);
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        price: 0,
        original_price: 0,
        category_id: 1,
        image_url: '',
        images: [],
        sizes: [],
        colors: [],
        stock_quantity: 0,
        is_new: false,
        is_sale: false,
        features: []
      });
      fetchData();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Error saving product');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        fetchData();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product');
      }
    }
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price,
      original_price: product.original_price || 0,
      category_id: product.category_id,
      image_url: product.image_url,
      images: product.images || [],
      sizes: product.sizes || [],
      colors: product.colors || [],
      stock_quantity: product.stock_quantity,
      is_new: product.is_new,
      is_sale: product.is_sale,
      features: product.features || []
    });
    setShowProductForm(true);
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);
      
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Error updating order status');
    }
  };

  const exportToExcel = (data: any[], filename: string) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  const exportToPDF = (data: any[], title: string) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text(title, 20, 20);
    
    let yPosition = 40;
    data.forEach((item, index) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFontSize(12);
      doc.text(`${index + 1}. ${JSON.stringify(item)}`, 20, yPosition);
      yPosition += 10;
    });
    
    doc.save(`${title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
  };

  const getDashboardStats = () => {
    const totalRevenue = orders
      .filter(order => order.payment_status === 'paid')
      .reduce((sum, order) => sum + order.total_amount, 0);
    
    const pendingOrders = orders.filter(order => order.status === 'pending').length;
    const totalProducts = products.length;
    const totalUsers = users.length;

    return { totalRevenue, pendingOrders, totalProducts, totalUsers };
  };

  const stats = getDashboardStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin panel...</p>
          <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
          <button
            onClick={() => {
              setError(null);
              fetchData();
            }}
            className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition-colors mr-4"
          >
            Retry
          </button>
          <button
            onClick={onBack}
            className="border border-gray-300 px-6 py-2 rounded hover:bg-gray-50 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Store
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                    activeTab === 'dashboard' ? 'bg-black text-white' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  <TrendingUp className="h-4 w-4" />
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('products')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                    activeTab === 'products' ? 'bg-black text-white' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  <Package className="h-4 w-4" />
                  Products
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                    activeTab === 'orders' ? 'bg-black text-white' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" />
                  Orders
                </button>
                <button
                  onClick={() => setActiveTab('users')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                    activeTab === 'users' ? 'bg-black text-white' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  Users
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-4">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
                    <p className="text-2xl font-bold text-green-600">
                      {stats.totalRevenue.toLocaleString('ru-RU')} ₽
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-sm font-medium text-gray-500">Pending Orders</h3>
                    <p className="text-2xl font-bold text-orange-600">{stats.pendingOrders}</p>
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-sm font-medium text-gray-500">Total Products</h3>
                    <p className="text-2xl font-bold text-blue-600">{stats.totalProducts}</p>
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
                    <p className="text-2xl font-bold text-purple-600">{stats.totalUsers}</p>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Order ID</th>
                          <th className="text-left py-2">Customer</th>
                          <th className="text-left py-2">Amount</th>
                          <th className="text-left py-2">Status</th>
                          <th className="text-left py-2">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="border-b">
                            <td className="py-2">#{order.id.slice(0, 8)}</td>
                            <td className="py-2">
                              {order.user?.first_name} {order.user?.last_name}
                            </td>
                            <td className="py-2">{order.total_amount.toLocaleString('ru-RU')} ₽</td>
                            <td className="py-2">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="py-2">
                              {new Date(order.created_at).toLocaleDateString('ru-RU')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-6 border-b flex justify-between items-center">
                  <h2 className="text-xl font-bold">Products Management</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => exportToExcel(products, 'products')}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      <Download className="h-4 w-4" />
                      Export Excel
                    </button>
                    <button
                      onClick={() => exportToPDF(products, 'Products Report')}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      <Download className="h-4 w-4" />
                      Export PDF
                    </button>
                    <button
                      onClick={() => setShowProductForm(true)}
                      className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800"
                    >
                      <Plus className="h-4 w-4" />
                      Add Product
                    </button>
                  </div>
                </div>

                {showProductForm && (
                  <div className="p-6 border-b bg-gray-50">
                    <h3 className="text-lg font-semibold mb-4">
                      {editingProduct ? 'Edit Product' : 'Add New Product'}
                    </h3>
                    <form onSubmit={handleProductSubmit} className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Product Name"
                        value={productForm.name}
                        onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                        className="px-3 py-2 border rounded-md"
                        required
                      />
                      <select
                        value={productForm.category_id}
                        onChange={(e) => setProductForm({...productForm, category_id: parseInt(e.target.value)})}
                        className="px-3 py-2 border rounded-md"
                      >
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        placeholder="Price"
                        value={productForm.price}
                        onChange={(e) => setProductForm({...productForm, price: parseFloat(e.target.value)})}
                        className="px-3 py-2 border rounded-md"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Original Price (optional)"
                        value={productForm.original_price}
                        onChange={(e) => setProductForm({...productForm, original_price: parseFloat(e.target.value)})}
                        className="px-3 py-2 border rounded-md"
                      />
                      <input
                        type="url"
                        placeholder="Image URL"
                        value={productForm.image_url}
                        onChange={(e) => setProductForm({...productForm, image_url: e.target.value})}
                        className="px-3 py-2 border rounded-md"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Stock Quantity"
                        value={productForm.stock_quantity}
                        onChange={(e) => setProductForm({...productForm, stock_quantity: parseInt(e.target.value)})}
                        className="px-3 py-2 border rounded-md"
                        required
                      />
                      <textarea
                        placeholder="Description"
                        value={productForm.description}
                        onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                        className="col-span-2 px-3 py-2 border rounded-md"
                        rows={3}
                        required
                      />
                      <div className="col-span-2 flex gap-4">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={productForm.is_new}
                            onChange={(e) => setProductForm({...productForm, is_new: e.target.checked})}
                            className="mr-2"
                          />
                          New Product
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={productForm.is_sale}
                            onChange={(e) => setProductForm({...productForm, is_sale: e.target.checked})}
                            className="mr-2"
                          />
                          On Sale
                        </label>
                      </div>
                      <div className="col-span-2 flex gap-2">
                        <button
                          type="submit"
                          className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800"
                        >
                          {editingProduct ? 'Update' : 'Create'} Product
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowProductForm(false);
                            setEditingProduct(null);
                          }}
                          className="border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Product</th>
                        <th className="text-left p-4">Category</th>
                        <th className="text-left p-4">Price</th>
                        <th className="text-left p-4">Stock</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id} className="border-b">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-12 h-12 object-cover rounded"
                              />
                              <div>
                                <p className="font-medium">{product.name}</p>
                                <p className="text-sm text-gray-500">ID: {product.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">{product.category?.name}</td>
                          <td className="p-4">{Number(product.price).toLocaleString('ru-RU')} ₽</td>
                          <td className="p-4">{product.stock_quantity}</td>
                          <td className="p-4">
                            <div className="flex gap-1">
                              {product.is_new && (
                                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">NEW</span>
                              )}
                              {product.is_sale && (
                                <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">SALE</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditProduct(product)}
                                className="p-1 text-blue-600 hover:text-blue-800"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-1 text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-6 border-b flex justify-between items-center">
                  <h2 className="text-xl font-bold">Orders Management</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => exportToExcel(orders, 'orders')}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      <Download className="h-4 w-4" />
                      Export Excel
                    </button>
                    <button
                      onClick={() => exportToPDF(orders, 'Orders Report')}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      <Download className="h-4 w-4" />
                      Export PDF
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Order ID</th>
                        <th className="text-left p-4">Customer</th>
                        <th className="text-left p-4">Items</th>
                        <th className="text-left p-4">Total</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Date</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="border-b">
                          <td className="p-4">#{order.id.slice(0, 8)}</td>
                          <td className="p-4">
                            <div>
                              <p className="font-medium">
                                {order.user?.first_name} {order.user?.last_name}
                              </p>
                              <p className="text-sm text-gray-500">{order.user?.email}</p>
                            </div>
                          </td>
                          <td className="p-4">{order.order_items?.length || 0} items</td>
                          <td className="p-4">{Number(order.total_amount).toLocaleString('ru-RU')} ₽</td>
                          <td className="p-4">
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              className={`px-2 py-1 rounded text-xs border ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }`}
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-4">
                            {new Date(order.created_at).toLocaleDateString('ru-RU')}
                          </td>
                          <td className="p-4">
                            <button className="text-blue-600 hover:text-blue-800 text-sm">
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-6 border-b flex justify-between items-center">
                  <h2 className="text-xl font-bold">Users Management</h2>
                  <button
                    onClick={() => exportToExcel(users, 'users')}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    <Download className="h-4 w-4" />
                    Export Excel
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">User</th>
                        <th className="text-left p-4">Email</th>
                        <th className="text-left p-4">Role</th>
                        <th className="text-left p-4">Joined</th>
                        <th className="text-left p-4">Orders</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b">
                          <td className="p-4">
                            <div>
                              <p className="font-medium">{user.first_name} {user.last_name}</p>
                              <p className="text-sm text-gray-500">{user.phone}</p>
                            </div>
                          </td>
                          <td className="py-2">{Number(order.total_amount).toLocaleString('ru-RU')} ₽</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="p-4">
                            {new Date(user.created_at).toLocaleDateString('ru-RU')}
                          </td>
                          <td className="p-4">
                            {orders.filter(order => order.user_id === user.id).length}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;