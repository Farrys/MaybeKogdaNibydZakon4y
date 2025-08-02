# ПЛАН ВОССТАНОВЛЕНИЯ АДМИН-ПАНЕЛИ
## Диагностика и устранение проблемы зависания на загрузке

---

## 1. ЭКСТРЕННАЯ ДИАГНОСТИКА

### 1.1 Проверка консоли браузера
```bash
# Откройте DevTools (F12) и проверьте:
# - Console: JavaScript ошибки
# - Network: неудачные запросы (статус 4xx, 5xx)
# - Performance: медленные запросы
```

### 1.2 Проверка состояния сервера
```bash
# Проверка загрузки CPU и памяти
top -p $(pgrep -f "node\|nginx\|apache")

# Проверка дискового пространства
df -h

# Проверка сетевых соединений
netstat -tulpn | grep :80
netstat -tulpn | grep :443
```

### 1.3 Проверка логов приложения
```bash
# Логи Node.js приложения
tail -f /var/log/stylehub/app.log
pm2 logs stylehub

# Логи веб-сервера
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log
```

---

## 2. ВОЗМОЖНЫЕ ПРИЧИНЫ ПРОБЛЕМЫ

### 🔴 КРИТИЧЕСКИЕ (требуют немедленного вмешательства)
1. **Недоступность базы данных Supabase**
   - Превышен лимит подключений
   - Проблемы с сетевым соединением
   - Неверные учетные данные

2. **Переполнение памяти сервера**
   - Memory leak в приложении
   - Недостаток RAM для обработки запросов

3. **Блокировка JavaScript выполнения**
   - Бесконечный цикл в коде
   - Неразрешенные Promise

### 🟡 ВАЖНЫЕ (влияют на производительность)
1. **Медленные SQL запросы**
   - Отсутствие индексов
   - Блокировки таблиц

2. **Проблемы с CDN/статическими ресурсами**
   - Недоступность внешних библиотек
   - Проблемы с загрузкой CSS/JS

### 🟢 ВТОРОСТЕПЕННЫЕ
1. **Проблемы с кэшированием**
2. **Устаревшие зависимости**

---

## 3. ПЛАН ВОССТАНОВЛЕНИЯ

### ЭТАП 1: Быстрое восстановление (5-10 минут)

#### 1.1 Перезапуск сервисов
```bash
# Перезапуск приложения
pm2 restart stylehub

# Перезапуск веб-сервера
sudo systemctl restart nginx

# Очистка кэша
pm2 flush
```

#### 1.2 Проверка подключения к БД
```bash
# Тест подключения к Supabase
curl -H "apikey: YOUR_SUPABASE_ANON_KEY" \
     -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
     "https://YOUR_PROJECT.supabase.co/rest/v1/users?select=count"
```

### ЭТАП 2: Диагностика кода (10-15 минут)

#### 2.1 Проверка AdminPanel компонента
```javascript
// Добавить отладочные логи в AdminPanel.tsx
console.log('AdminPanel: Starting component mount');
console.log('AdminPanel: User state:', user);
console.log('AdminPanel: Loading state:', loading);
```

#### 2.2 Проверка хуков данных
```javascript
// В useAuth.ts добавить логирование
console.log('useAuth: Auth state change', { user, loading });

// В useProducts.ts
console.log('useProducts: Fetching products', { categorySlug });
```

### ЭТАП 3: Исправление проблем (15-30 минут)

#### 3.1 Оптимизация запросов к БД
```sql
-- Проверка медленных запросов
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Добавление недостающих индексов
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_category_created 
ON products(category_id, created_at);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_status 
ON orders(user_id, status);
```

#### 3.2 Добавление обработки ошибок
```javascript
// Улучшенная обработка ошибок в AdminPanel
const [error, setError] = useState(null);

useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([
        fetchProducts(),
        fetchOrders(),
        fetchUsers()
      ]);
    } catch (err) {
      console.error('AdminPanel fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    fetchData();
  }
}, [user]);
```

### ЭТАП 4: Мониторинг и проверка (5-10 минут)

#### 4.1 Проверка восстановления
```bash
# Проверка доступности админ-панели
curl -I https://your-domain.com/admin

# Мониторинг производительности
htop
iotop
```

#### 4.2 Тестирование функционала
- [ ] Вход в админ-панель
- [ ] Загрузка дашборда
- [ ] Просмотр товаров
- [ ] Просмотр заказов
- [ ] Экспорт данных

---

## 4. ПРЕВЕНТИВНЫЕ МЕРЫ

### 4.1 Мониторинг
```bash
# Настройка мониторинга с помощью PM2
pm2 install pm2-server-monit

# Настройка алертов
pm2 set pm2-server-monit:conf '{"email": "admin@stylehub.com"}'
```

### 4.2 Резервное копирование
```bash
# Ежедневное резервное копирование БД
0 2 * * * pg_dump -h your-supabase-host -U postgres your_db > /backup/db_$(date +\%Y\%m\%d).sql

# Резервное копирование кода
0 3 * * * tar -czf /backup/code_$(date +\%Y\%m\%d).tar.gz /var/www/stylehub
```

### 4.3 Оптимизация производительности
```javascript
// Добавление React.memo для оптимизации
const AdminPanel = React.memo(({ onBack }) => {
  // ... компонент
});

// Ленивая загрузка компонентов
const AdminPanel = React.lazy(() => import('./AdminPanel'));
```

---

## 5. КОНТРОЛЬНЫЙ СПИСОК ВОССТАНОВЛЕНИЯ

### ✅ Немедленные действия (0-5 мин)
- [ ] Проверить консоль браузера на ошибки
- [ ] Проверить статус сервера (CPU, RAM, диск)
- [ ] Перезапустить приложение (pm2 restart)
- [ ] Проверить подключение к Supabase

### ✅ Диагностика (5-15 мин)
- [ ] Проанализировать логи приложения
- [ ] Проверить медленные SQL запросы
- [ ] Добавить отладочные логи в код
- [ ] Проверить права доступа к файлам

### ✅ Исправления (15-45 мин)
- [ ] Исправить найденные ошибки в коде
- [ ] Оптимизировать SQL запросы
- [ ] Добавить обработку ошибок
- [ ] Обновить зависимости при необходимости

### ✅ Проверка (45-60 мин)
- [ ] Протестировать все функции админ-панели
- [ ] Проверить производительность
- [ ] Настроить мониторинг
- [ ] Документировать изменения

---

## 6. ЭКСТРЕННЫЕ КОНТАКТЫ

**Системный администратор:** +7 (XXX) XXX-XX-XX
**Разработчик:** +7 (XXX) XXX-XX-XX
**Хостинг поддержка:** support@hosting.com
**Supabase поддержка:** https://supabase.com/support

---

## 7. ВРЕМЕННЫЕ ОЦЕНКИ

| Этап | Время | Описание |
|------|-------|----------|
| Диагностика | 5-10 мин | Выявление причины |
| Быстрое исправление | 5-15 мин | Перезапуск сервисов |
| Глубокое исправление | 15-30 мин | Исправление кода/БД |
| Тестирование | 10-15 мин | Проверка работоспособности |
| **ИТОГО** | **35-70 мин** | Полное восстановление |

---

*Документ создан: $(date)*
*Версия: 1.0*
*Ответственный: Системный администратор*