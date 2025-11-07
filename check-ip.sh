#!/bin/bash

# Скрипт для проверки IP адреса и сертификата

echo "🔍 Проверка текущего IP адреса и сертификата"
echo "=============================================="
echo ""

# Текущий IP
CURRENT_IP=$(ifconfig | grep "inet " | grep -v "127.0.0.1" | awk '{print $2}' | head -1)
echo "📡 Текущий IP адрес: $CURRENT_IP"
echo ""

# IP в сертификате
if [ -f "server.cert" ]; then
    echo "📋 IP адреса в сертификате:"
    openssl x509 -in server.cert -text -noout | grep -A 2 "Subject Alternative Name"
    echo ""
    
    # Проверяем совпадение
    if openssl x509 -in server.cert -text -noout | grep -q "$CURRENT_IP"; then
        echo "✅ Сертификат соответствует текущему IP"
    else
        echo "⚠️  Сертификат НЕ соответствует текущему IP!"
        echo "   Запустите: ./update-cert.sh"
    fi
    
    # Проверяем срок действия
    echo ""
    echo "📅 Срок действия сертификата:"
    openssl x509 -in server.cert -noout -dates
else
    echo "❌ Файл server.cert не найден"
    echo "   Запустите: ./update-cert.sh"
fi

echo ""
echo "🌐 Сервер будет доступен по адресу:"
echo "   https://$CURRENT_IP:8000/"

