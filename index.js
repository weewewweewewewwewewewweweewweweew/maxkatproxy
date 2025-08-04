// Импортируем необходимые библиотеки
const express = require('express');
const axios = require('axios');
const cors = require('cors');

// Создаем приложение Express
const app = express();

// Включаем CORS, чтобы ваш сайт мог делать запросы к этому прокси
app.use(cors());

// Основной маршрут для проксирования
app.get('/', async (req, res) => {
  // Получаем целевой URL из параметра запроса (например, ?url=https://api.tmdb.org/...)
  const targetUrl = req.query.url;

  // Проверяем, был ли передан URL
  if (!targetUrl) {
    return res.status(400).send('Ошибка: параметр "url" не указан.');
  }

  try {
    // Делаем запрос к целевому URL с помощью axios
    // Передаем заголовки из оригинального запроса, если они есть (например, X-API-KEY)
    const response = await axios.get(targetUrl, {
      headers: {
        'X-API-KEY': req.headers['x-api-key'], // Важно для Кинопоиска
        'User-Agent': req.headers['user-agent'], // Полезно для некоторых API
      },
      responseType: 'stream' // Важно для корректной передачи изображений
    });
    
    // Передаем заголовки из ответа API (например, Content-Type) обратно в браузер
    res.set(response.headers);
    // Направляем поток данных (ответ) напрямую в браузер
    response.data.pipe(res);

  } catch (error) {
    // Если произошла ошибка (например, API вернуло 404 или недоступно)
    console.error('Ошибка при проксировании:', error.message);
    const statusCode = error.response ? error.response.status : 500;
    const statusText = error.response ? error.response.statusText : 'Внутренняя ошибка сервера';
    res.status(statusCode).send(`Ошибка проксирования: ${statusText}`);
  }
});

// Запускаем сервер (Vercel сам определит порт)
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Прокси-сервер запущен на порту ${PORT}`);
});

// Экспортируем приложение для Vercel
module.exports = app;