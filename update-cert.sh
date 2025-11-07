#!/bin/bash

# Скрипт для обновления SSL сертификата

echo "🔍 Определяю текущий IP адрес..."

# Получаем текущий IP адрес
CURRENT_IP=$(ifconfig | grep "inet " | grep -v "127.0.0.1" | awk '{print $2}' | head -1)

if [ -z "$CURRENT_IP" ]; then
    echo "❌ Не удалось определить IP адрес"
    exit 1
fi

echo "✅ Текущий IP: $CURRENT_IP"

# Создаем конфигурационный файл OpenSSL
cat > openssl.cnf << EOF
[req]
default_bits = 2048
prompt = no
default_md = sha256
distinguished_name = dn
req_extensions = req_ext

[dn]
C=RU
ST=State
L=City
O=RobotServer
CN=$CURRENT_IP

[req_ext]
subjectAltName = @alt_names

[alt_names]
IP.1 = $CURRENT_IP
IP.2 = 127.0.0.1
DNS.1 = localhost
EOF

echo "📝 Создаю новый SSL сертификат..."

# Создаем новый сертификат
openssl req -new -x509 -newkey rsa:2048 -sha256 -nodes \
    -keyout server.key \
    -days 365 \
    -out server.cert \
    -config openssl.cnf \
    -extensions req_ext

if [ $? -eq 0 ]; then
    echo "✅ Сертификат успешно создан для IP: $CURRENT_IP"
    echo ""
    echo "📋 Сертификат действителен для:"
    openssl x509 -in server.cert -text -noout | grep -A 2 "Subject Alternative Name"
    echo ""
    echo "🔄 Перезапустите сервер: npm start"
else
    echo "❌ Ошибка при создании сертификата"
    exit 1
fi

