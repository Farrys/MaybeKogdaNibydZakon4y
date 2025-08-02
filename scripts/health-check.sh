#!/bin/bash

# StyleHub Health Check Script
# Проверяет состояние всех компонентов системы

echo "=== STYLEHUB HEALTH CHECK ==="
echo "Timestamp: $(date)"
echo "================================"

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Функция для проверки статуса
check_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
    fi
}

# 1. Проверка процессов
echo -e "\n${YELLOW}1. ПРОЦЕССЫ${NC}"
echo "--------------------------------"

# Проверка Node.js процесса
pgrep -f "node" > /dev/null
check_status $? "Node.js процесс запущен"

# Проверка Nginx
pgrep -f "nginx" > /dev/null
check_status $? "Nginx запущен"

# 2. Проверка портов
echo -e "\n${YELLOW}2. СЕТЕВЫЕ ПОРТЫ${NC}"
echo "--------------------------------"

# Проверка порта 3000 (приложение)
netstat -tulpn | grep ":3000" > /dev/null
check_status $? "Порт 3000 (приложение) доступен"

# Проверка порта 80 (HTTP)
netstat -tulpn | grep ":80" > /dev/null
check_status $? "Порт 80 (HTTP) доступен"

# Проверка порта 443 (HTTPS)
netstat -tulpn | grep ":443" > /dev/null
check_status $? "Порт 443 (HTTPS) доступен"

# 3. Проверка ресурсов системы
echo -e "\n${YELLOW}3. СИСТЕМНЫЕ РЕСУРСЫ${NC}"
echo "--------------------------------"

# Проверка использования CPU
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | awk -F'%' '{print $1}')
if (( $(echo "$CPU_USAGE < 80" | bc -l) )); then
    echo -e "${GREEN}✓ PASS${NC}: CPU использование: ${CPU_USAGE}%"
else
    echo -e "${RED}✗ FAIL${NC}: CPU использование: ${CPU_USAGE}% (высокое)"
fi

# Проверка использования памяти
MEM_USAGE=$(free | grep Mem | awk '{printf("%.1f"), $3/$2 * 100.0}')
if (( $(echo "$MEM_USAGE < 85" | bc -l) )); then
    echo -e "${GREEN}✓ PASS${NC}: Память использована: ${MEM_USAGE}%"
else
    echo -e "${RED}✗ FAIL${NC}: Память использована: ${MEM_USAGE}% (высокое)"
fi

# Проверка дискового пространства
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -lt 85 ]; then
    echo -e "${GREEN}✓ PASS${NC}: Диск использован: ${DISK_USAGE}%"
else
    echo -e "${RED}✗ FAIL${NC}: Диск использован: ${DISK_USAGE}% (высокое)"
fi

# 4. Проверка подключения к базе данных
echo -e "\n${YELLOW}4. БАЗА ДАННЫХ${NC}"
echo "--------------------------------"

# Проверка подключения к Supabase (требует настройки переменных окружения)
if [ -n "$VITE_SUPABASE_URL" ] && [ -n "$VITE_SUPABASE_ANON_KEY" ]; then
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
        -H "apikey: $VITE_SUPABASE_ANON_KEY" \
        -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY" \
        "$VITE_SUPABASE_URL/rest/v1/")
    
    if [ "$HTTP_STATUS" -eq 200 ]; then
        echo -e "${GREEN}✓ PASS${NC}: Подключение к Supabase успешно"
    else
        echo -e "${RED}✗ FAIL${NC}: Подключение к Supabase неудачно (HTTP: $HTTP_STATUS)"
    fi
else
    echo -e "${YELLOW}⚠ SKIP${NC}: Переменные окружения Supabase не настроены"
fi

# 5. Проверка веб-сервиса
echo -e "\n${YELLOW}5. ВЕБ-СЕРВИС${NC}"
echo "--------------------------------"

# Проверка главной страницы
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/)
if [ "$HTTP_STATUS" -eq 200 ]; then
    echo -e "${GREEN}✓ PASS${NC}: Главная страница доступна"
else
    echo -e "${RED}✗ FAIL${NC}: Главная страница недоступна (HTTP: $HTTP_STATUS)"
fi

# Проверка админ-панели
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/admin)
if [ "$HTTP_STATUS" -eq 200 ]; then
    echo -e "${GREEN}✓ PASS${NC}: Админ-панель доступна"
else
    echo -e "${RED}✗ FAIL${NC}: Админ-панель недоступна (HTTP: $HTTP_STATUS)"
fi

# 6. Проверка логов на ошибки
echo -e "\n${YELLOW}6. ЛОГИ${NC}"
echo "--------------------------------"

# Проверка логов приложения на критические ошибки
if [ -f "/var/log/stylehub/app.log" ]; then
    ERROR_COUNT=$(tail -100 /var/log/stylehub/app.log | grep -i "error\|critical\|fatal" | wc -l)
    if [ "$ERROR_COUNT" -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: Нет критических ошибок в логах приложения"
    else
        echo -e "${RED}✗ FAIL${NC}: Найдено $ERROR_COUNT ошибок в логах приложения"
    fi
else
    echo -e "${YELLOW}⚠ SKIP${NC}: Лог файл приложения не найден"
fi

# Проверка логов Nginx на ошибки
if [ -f "/var/log/nginx/error.log" ]; then
    ERROR_COUNT=$(tail -100 /var/log/nginx/error.log | grep -i "error\|critical" | wc -l)
    if [ "$ERROR_COUNT" -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: Нет критических ошибок в логах Nginx"
    else
        echo -e "${RED}✗ FAIL${NC}: Найдено $ERROR_COUNT ошибок в логах Nginx"
    fi
else
    echo -e "${YELLOW}⚠ SKIP${NC}: Лог файл Nginx не найден"
fi

echo -e "\n${YELLOW}=== ПРОВЕРКА ЗАВЕРШЕНА ===${NC}"
echo "Timestamp: $(date)"