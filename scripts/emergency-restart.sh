#!/bin/bash

# Emergency Restart Script for StyleHub
# Экстренный перезапуск всех сервисов

echo "=== EMERGENCY RESTART STYLEHUB ==="
echo "Timestamp: $(date)"
echo "==================================="

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Функция логирования
log() {
    echo -e "${YELLOW}[$(date '+%H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# 1. Остановка всех сервисов
log "Остановка сервисов..."

# Остановка PM2 процессов
if command -v pm2 &> /dev/null; then
    log "Остановка PM2 процессов"
    pm2 stop all
    pm2 delete all
    success "PM2 процессы остановлены"
else
    # Альтернативный способ остановки Node.js процессов
    log "Остановка Node.js процессов"
    pkill -f "node"
fi

# Остановка Nginx
if systemctl is-active --quiet nginx; then
    log "Остановка Nginx"
    sudo systemctl stop nginx
    success "Nginx остановлен"
fi

# 2. Очистка кэша и временных файлов
log "Очистка кэша..."

# Очистка PM2 логов
if command -v pm2 &> /dev/null; then
    pm2 flush
fi

# Очистка Node.js кэша
if [ -d "node_modules/.cache" ]; then
    rm -rf node_modules/.cache
    success "Node.js кэш очищен"
fi

# Очистка системного кэша
sync
echo 3 > /proc/sys/vm/drop_caches 2>/dev/null || true

# 3. Проверка портов
log "Проверка занятых портов..."

# Освобождение порта 3000
if lsof -ti:3000 &> /dev/null; then
    log "Освобождение порта 3000"
    lsof -ti:3000 | xargs kill -9
fi

# Освобождение порта 80
if lsof -ti:80 &> /dev/null; then
    log "Освобождение порта 80"
    sudo lsof -ti:80 | xargs sudo kill -9
fi

# 4. Проверка системных ресурсов
log "Проверка системных ресурсов..."

# Проверка памяти
MEM_USAGE=$(free | grep Mem | awk '{printf("%.1f"), $3/$2 * 100.0}')
log "Использование памяти: ${MEM_USAGE}%"

# Проверка диска
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}')
log "Использование диска: ${DISK_USAGE}"

# 5. Запуск сервисов
log "Запуск сервисов..."

# Переход в директорию проекта
cd /var/www/stylehub || cd /home/project || {
    error "Не удалось найти директорию проекта"
    exit 1
}

# Установка зависимостей (если необходимо)
if [ ! -d "node_modules" ]; then
    log "Установка зависимостей..."
    npm install
fi

# Запуск приложения через PM2
if command -v pm2 &> /dev/null; then
    log "Запуск приложения через PM2"
    
    # Создание ecosystem файла если не существует
    if [ ! -f "ecosystem.config.js" ]; then
        cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'stylehub',
    script: 'npm',
    args: 'run dev',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
EOF
    fi
    
    pm2 start ecosystem.config.js
    pm2 save
    success "Приложение запущено через PM2"
else
    # Альтернативный запуск
    log "Запуск приложения в фоновом режиме"
    nohup npm run dev > /var/log/stylehub.log 2>&1 &
    success "Приложение запущено"
fi

# Запуск Nginx
log "Запуск Nginx"
sudo systemctl start nginx
sudo systemctl enable nginx
success "Nginx запущен"

# 6. Проверка статуса
log "Проверка статуса сервисов..."

sleep 5

# Проверка приложения
if curl -s http://localhost:3000 > /dev/null; then
    success "Приложение доступно на порту 3000"
else
    error "Приложение недоступно на порту 3000"
fi

# Проверка Nginx
if systemctl is-active --quiet nginx; then
    success "Nginx работает"
else
    error "Nginx не запущен"
fi

# Проверка PM2 процессов
if command -v pm2 &> /dev/null; then
    pm2 status
fi

# 7. Финальная проверка
log "Финальная проверка системы..."

# Запуск health check
if [ -f "scripts/health-check.sh" ]; then
    bash scripts/health-check.sh
fi

echo -e "\n${GREEN}=== ПЕРЕЗАПУСК ЗАВЕРШЕН ===${NC}"
echo "Timestamp: $(date)"
echo "Проверьте работу сайта: http://your-domain.com"
echo "Админ-панель: http://your-domain.com/admin"