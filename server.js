const express = require('express');
const https = require('https');
const fs = require('fs');
const app = express();

const PORT = 8000;
const HOST = '0.0.0.0'; // Слушаем на всех интерфейсах для доступа из локальной сети
const VALID_TOKEN = 'airi_rob_2025';

// Загрузка SSL сертификатов
const options = {
    key: fs.readFileSync('server.key'),
    cert: fs.readFileSync('server.cert')
};

// Middleware для CORS (разрешаем запросы из любого источника)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
});

// Middleware для логирования запросов
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} от ${req.ip}`);
    next();
});

// GET endpoint /run-script
app.get('/run-script', (req, res) => {
    const token = req.query.token;

    // Проверка токена
    if (!token) {
        return res.status(400).json({
            success: false,
            message: 'Токен не предоставлен'
        });
    }

    if (token !== VALID_TOKEN) {
        return res.status(403).json({
            success: false,
            message: 'Неверный токен'
        });
    }

    // Успешный ответ
    console.log('✓ Скрипт запущен с валидным токеном');

    res.json({
        success: true,
        message: 'Скрипт успешно запущен',
        timestamp: new Date().toISOString()
    });

    // Здесь можно добавить логику запуска вашего скрипта
    // Например:
    // const { exec } = require('child_process');
    // exec('python your_script.py', (error, stdout, stderr) => {
    //   if (error) {
    //     console.error(`Ошибка: ${error}`);
    //     return;
    //   }
    //   console.log(`Результат: ${stdout}`);
    // });
});

// Базовый endpoint для проверки работы сервера
app.get('/', (req, res) => {
    res.json({
        status: 'running',
        message: 'Сервер работает',
        endpoints: {
            runScript: '/run-script?token=airi_rob_2025'
        }
    });
});

// Обработка 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint не найден'
    });
});

// Запуск сервера с HTTPS
https.createServer(options, app).listen(PORT, HOST, () => {
    console.log('═══════════════════════════════════════════════════════');
    console.log(`✓ HTTPS Сервер запущен на https://${HOST}:${PORT}`);
    console.log(`✓ Локальный доступ: https://localhost:${PORT}`);
    console.log(`✓ Сетевой доступ: https://192.168.50.3:${PORT}`);
    console.log('═══════════════════════════════════════════════════════');
    console.log(`\nДля запуска скрипта используйте:`);
    console.log(`https://192.168.50.3:${PORT}/run-script?token=${VALID_TOKEN}`);
    console.log('\n⚠️  При первом обращении браузер покажет предупреждение');
    console.log('   о сертификате - нажмите "Продолжить" или "Accept"');
    console.log('');
});

// Обработка ошибок
process.on('uncaughtException', (error) => {
    console.error('Необработанная ошибка:', error);
});

process.on('SIGINT', () => {
    console.log('\n\nСервер остановлен');
    process.exit(0);
});

