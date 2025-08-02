#!/bin/bash

# StyleHub Monitoring Script
# Непрерывный мониторинг состояния системы

LOGFILE="/var/log/stylehub-monitor.log"
ALERT_EMAIL="admin@stylehub.com"
CHECK_INTERVAL=60  # секунды

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Функции логирования
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOGFILE"
}

alert() {
    echo -e "${RED}[ALERT]${NC} $1"
    log "ALERT: $1"
    
    # Отправка email уведомления (требует настройки mail)
    if command -v mail &> /dev/null; then
        echo "StyleHub Alert: $1" | mail -s "StyleHub System Alert" "$ALERT_EMAIL"
    fi
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
    log "WARNING: $1"
}

info() {
    echo -e "${GREEN}[INFO]${NC} $1"
    log "INFO: $1"
}

# Проверка процессов
check_processes() {
    # Проверка Node.js
    if ! pgrep -f "node" > /dev/null; then
        alert "Node.js процесс не запущен!"
        return 1
    fi
    
    # Проверка Nginx
    if ! pgrep -f "nginx" > /dev/null; then
        alert "Nginx не запущен!"
        return 1
    fi
    
    return 0
}

# Проверка портов
check_ports() {
    # Порт 3000 (приложение)
    if ! netstat -tulpn | grep ":3000" > /dev/null; then
        alert "Порт 3000 недоступен!"
        return 1
    fi
    
    # Порт 80 (HTTP)
    if ! netstat -tulpn | grep ":80" > /dev/null; then
        warning "Порт 80 недоступен"
    fi
    
    return 0
}

# Проверка ресурсов
check_resources() {
    # CPU
    CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | awk -F'%' '{print $1}')
    if (( $(echo "$CPU_USAGE > 90" | bc -l) )); then
        alert "Высокое использование CPU: ${CPU_USAGE}%"
    elif (( $(echo "$CPU_USAGE > 75" | bc -l) )); then
        warning "Повышенное использование CPU: ${CPU_USAGE}%"
    fi
    
    # Память
    MEM_USAGE=$(free | grep Mem | awk '{printf("%.1f"), $3/$2 * 100.0}')
    if (( $(echo "$MEM_USAGE > 90" | bc -l) )); then
        alert "Высокое использование памяти: ${MEM_USAGE}%"
    elif (( $(echo "$MEM_USAGE > 80" | bc -l) )); then
        warning "Повышенное использование памяти: ${MEM_USAGE}%"
    fi
    
    # Диск
    DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ "$DISK_USAGE" -gt 90 ]; then
        alert "Высокое использование диска: ${DISK_USAGE}%"
    elif [ "$DISK_USAGE" -gt 80 ]; then
        warning "Повышенное использование диска: ${DISK_USAGE}%"
    fi
}

# Проверка веб-сервиса
check_web_service() {
    # Главная страница
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 http://localhost:3000/)
    if [ "$HTTP_STATUS" -ne 200 ]; then
        alert "Главная страница недоступна (HTTP: $HTTP_STATUS)"
        return 1
    fi
    
    # Админ-панель
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 http://localhost:3000/admin)
    if [ "$HTTP_STATUS" -ne 200 ]; then
        alert "Админ-панель недоступна (HTTP: $HTTP_STATUS)"
        return 1
    fi
    
    return 0
}

# Проверка базы данных
check_database() {
    if [ -n "$VITE_SUPABASE_URL" ] && [ -n "$VITE_SUPABASE_ANON_KEY" ]; then
        HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 \
            -H "apikey: $VITE_SUPABASE_ANON_KEY" \
            -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY" \
            "$VITE_SUPABASE_URL/rest/v1/")
        
        if [ "$HTTP_STATUS" -ne 200 ]; then
            alert "База данных Supabase недоступна (HTTP: $HTTP_STATUS)"
            return 1
        fi
    fi
    
    return 0
}

# Автоматическое восстановление
auto_recovery() {
    warning "Попытка автоматического восстановления..."
    
    # Перезапуск приложения
    if command -v pm2 &> /dev/null; then
        pm2 restart stylehub
        sleep 10
    fi
    
    # Проверка после перезапуска
    if check_web_service; then
        info "Автоматическое восстановление успешно"
        return 0
    else
        alert "Автоматическое восстановление не удалось"
        return 1
    fi
}

# Основной цикл мониторинга
main_loop() {
    info "Запуск мониторинга StyleHub (интервал: ${CHECK_INTERVAL}s)"
    
    while true; do
        ERRORS=0
        
        # Выполнение всех проверок
        check_processes || ((ERRORS++))
        check_ports || ((ERRORS++))
        check_resources
        check_web_service || ((ERRORS++))
        check_database || ((ERRORS++))
        
        # Если есть критические ошибки, попытка восстановления
        if [ "$ERRORS" -gt 0 ]; then
            warning "Обнаружено $ERRORS критических ошибок"
            auto_recovery
        else
            info "Все системы работают нормально"
        fi
        
        sleep "$CHECK_INTERVAL"
    done
}

# Обработка сигналов
trap 'info "Остановка мониторинга"; exit 0' SIGTERM SIGINT

# Создание лог файла
touch "$LOGFILE"

# Загрузка переменных окружения
if [ -f ".env" ]; then
    source .env
fi

# Запуск мониторинга
case "${1:-start}" in
    start)
        main_loop
        ;;
    check)
        info "Однократная проверка системы"
        check_processes && check_ports && check_web_service && check_database
        info "Проверка завершена"
        ;;
    *)
        echo "Использование: $0 {start|check}"
        echo "  start - запуск непрерывного мониторинга"
        echo "  check - однократная проверка"
        exit 1
        ;;
esac