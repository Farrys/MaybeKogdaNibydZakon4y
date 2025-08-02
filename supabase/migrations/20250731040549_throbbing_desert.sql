/*
  # Initial E-commerce Database Schema

  1. New Tables
    - `users` - User profiles with authentication data
    - `categories` - Product categories (Women, Men, Accessories, etc.)
    - `products` - Product catalog with all details
    - `orders` - Customer orders
    - `order_items` - Individual items within orders

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Admin-only access for management operations

  3. Sample Data
    - Initial categories
    - Sample products for demonstration
*/

-- Create users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text,
  birth_date date,
  role text DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id serial PRIMARY KEY,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  image_url text,
  created_at timestamptz DEFAULT now()
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id serial PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  price decimal(10,2) NOT NULL,
  original_price decimal(10,2),
  category_id integer REFERENCES categories(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  images text[] DEFAULT '{}',
  sizes text[] DEFAULT '{}',
  colors text[] DEFAULT '{}',
  stock_quantity integer DEFAULT 0,
  is_new boolean DEFAULT false,
  is_sale boolean DEFAULT false,
  features text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  total_amount decimal(10,2) NOT NULL,
  shipping_address jsonb NOT NULL,
  payment_method text NOT NULL,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id integer REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL,
  price decimal(10,2) NOT NULL,
  selected_size text,
  selected_color text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
CREATE POLICY "Users can read own data" ON users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all users" ON users
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for categories table
CREATE POLICY "Anyone can read categories" ON categories
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage categories" ON categories
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for products table
CREATE POLICY "Anyone can read products" ON products
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage products" ON products
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for orders table
CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create own orders" ON orders
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can read all orders" ON orders
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update orders" ON orders
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for order_items table
CREATE POLICY "Users can read own order items" ON order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create order items for own orders" ON order_items
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can read all order items" ON order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Insert initial categories
INSERT INTO categories (name, slug, description, image_url) VALUES
  ('Женская одежда', 'women', 'Стильная женская одежда для любого случая', 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Мужская одежда', 'men', 'Классическая и современная мужская одежда', 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Обувь', 'shoes', 'Качественная обувь для мужчин и женщин', 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Аксессуары', 'accessories', 'Стильные аксессуары и украшения', 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800');

-- Insert sample products
INSERT INTO products (name, description, price, original_price, category_id, image_url, images, sizes, colors, stock_quantity, is_new, is_sale, features) VALUES
  (
    'Элегантное черное платье',
    'Изысканное черное платье из премиальных материалов. Идеально подходит для вечерних мероприятий и особых случаев.',
    8900,
    12900,
    1,
    'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['XS', 'S', 'M', 'L', 'XL'],
    ARRAY['black'],
    15,
    false,
    true,
    ARRAY['Премиальные материалы', 'Элегантный крой', 'Подходит для особых случаев']
  ),
  (
    'Классический мужской костюм',
    'Элегантный мужской костюм из высококачественной шерсти. Безупречная посадка и стильный дизайн.',
    24900,
    null,
    2,
    'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['46', '48', '50', '52', '54'],
    ARRAY['navy', 'black', 'charcoal'],
    8,
    true,
    false,
    ARRAY['100% шерсть', 'Классический крой', 'Профессиональная чистка']
  ),
  (
    'Кожаная сумка премиум',
    'Роскошная кожаная сумка ручной работы. Изготовлена из натуральной итальянской кожи.',
    15900,
    null,
    4,
    'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['One Size'],
    ARRAY['brown', 'black', 'tan'],
    12,
    false,
    false,
    ARRAY['Натуральная кожа', 'Ручная работа', 'Итальянское качество']
  ),
  (
    'Стильные кроссовки',
    'Современные кроссовки с превосходной амортизацией и стильным дизайном.',
    12900,
    16900,
    3,
    'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['36', '37', '38', '39', '40', '41', '42', '43', '44'],
    ARRAY['white', 'black', 'gray'],
    25,
    false,
    true,
    ARRAY['Дышащие материалы', 'Амортизация', 'Стильный дизайн']
  ),
  (
    'Шелковая блузка',
    'Изысканная шелковая блузка с деликатной отделкой. Идеальна для офиса и вечерних выходов.',
    6900,
    null,
    1,
    'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['XS', 'S', 'M', 'L'],
    ARRAY['white', 'cream', 'blush'],
    20,
    true,
    false,
    ARRAY['100% шелк', 'Деликатная стирка', 'Элегантный крой']
  ),
  (
    'Джинсы slim fit',
    'Классические джинсы slim fit из премиального денима. Комфортная посадка и стильный вид.',
    7900,
    null,
    2,
    'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['28', '30', '32', '34', '36', '38'],
    ARRAY['blue', 'black', 'gray'],
    30,
    false,
    false,
    ARRAY['Премиальный деним', 'Slim fit', 'Стрейч']
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_products_is_new ON products(is_new);
CREATE INDEX IF NOT EXISTS idx_products_is_sale ON products(is_sale);