/*
  # Исправление схемы базы данных

  1. Исправление связей между таблицами
  2. Добавление недостающих данных
  3. Исправление политик безопасности
*/

-- Создание категорий если их нет
INSERT INTO categories (name, slug, description) VALUES
  ('Женская одежда', 'women', 'Стильная женская одежда'),
  ('Мужская одежда', 'men', 'Классическая мужская одежда'),
  ('Аксессуары', 'accessories', 'Модные аксессуары'),
  ('Обувь', 'shoes', 'Качественная обувь')
ON CONFLICT (slug) DO NOTHING;

-- Добавление демонстрационных товаров
INSERT INTO products (name, description, price, original_price, category_id, image_url, images, sizes, colors, stock_quantity, is_new, is_sale, features) VALUES
  (
    'Элегантное черное платье',
    'Стильное черное платье для особых случаев. Изготовлено из высококачественных материалов.',
    8900,
    12900,
    (SELECT id FROM categories WHERE slug = 'women' LIMIT 1),
    'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['S', 'M', 'L', 'XL'],
    ARRAY['black'],
    15,
    false,
    true,
    ARRAY['Премиум качество', 'Элегантный дизайн', 'Комфортная посадка']
  ),
  (
    'Классический мужской костюм',
    'Элегантный мужской костюм для деловых встреч и торжественных мероприятий.',
    24900,
    NULL,
    (SELECT id FROM categories WHERE slug = 'men' LIMIT 1),
    'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['M', 'L', 'XL', 'XXL'],
    ARRAY['navy', 'black', 'charcoal'],
    8,
    true,
    false,
    ARRAY['Итальянская ткань', 'Классический крой', 'Ручная работа']
  ),
  (
    'Кожаная сумка премиум',
    'Роскошная кожаная сумка ручной работы. Идеальный аксессуар для современной женщины.',
    15900,
    NULL,
    (SELECT id FROM categories WHERE slug = 'accessories' LIMIT 1),
    'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['One Size'],
    ARRAY['brown', 'black', 'tan'],
    12,
    false,
    false,
    ARRAY['Натуральная кожа', 'Ручная работа', 'Множество отделений']
  ),
  (
    'Стильные кроссовки',
    'Современные кроссовки для активного образа жизни. Комфорт и стиль в одном.',
    12900,
    16900,
    (SELECT id FROM categories WHERE slug = 'shoes' LIMIT 1),
    'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800'],
    ARRAY['38', '39', '40', '41', '42', '43', '44'],
    ARRAY['white', 'black', 'gray'],
    25,
    false,
    true,
    ARRAY['Дышащий материал', 'Амортизация', 'Стильный дизайн']
  )
ON CONFLICT (name) DO NOTHING;

-- Обновление политик безопасности для админов
DROP POLICY IF EXISTS "Admins can manage all data" ON products;
CREATE POLICY "Admins can manage all data" ON products
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'admin'
    )
  );

-- Политика для обычных пользователей на чтение товаров
DROP POLICY IF EXISTS "Anyone can read products" ON products;
CREATE POLICY "Anyone can read products" ON products
  FOR SELECT TO anon, authenticated
  USING (true);

-- Исправление политик для заказов
DROP POLICY IF EXISTS "Users can manage own orders" ON orders;
CREATE POLICY "Users can manage own orders" ON orders
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Политика для админов на управление всеми заказами
DROP POLICY IF EXISTS "Admins can manage all orders" ON orders;
CREATE POLICY "Admins can manage all orders" ON orders
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'admin'
    )
  );