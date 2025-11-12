# Автобусный парк - Фронтенд

Это фронтенд-приложение для системы управления автобусным парком, разработанное с использованием React, TypeScript и Material UI.

## Функциональность

- Авторизация и аутентификация пользователей
- Регистрация новых пользователей (водителей и мастеров)
- Защищенные маршруты в зависимости от роли пользователя
- Интеграция с бэкендом через RESTful API

## Структура проекта

```
src/
├── components/        # Переиспользуемые компоненты
├── context/           # React контекст для управления состоянием
├── pages/             # Компоненты страниц
├── services/          # Сервисы для работы с API
├── types/             # TypeScript типы и интерфейсы
├── utils/             # Вспомогательные функции
├── App.tsx            # Корневой компонент приложения
└── index.tsx          # Точка входа приложения
```

## Требования

- Node.js (версия 14.x или выше)
- npm (версия 6.x или выше)

## Установка

1. Клонировать репозиторий
2. Установить зависимости:

```bash
npm install
```

## Запуск для разработки

```bash
npm start
```

Приложение будет доступно по адресу [http://localhost:3000](http://localhost:3000).

## Сборка для продакшена

```bash
npm run build
```

Собранное приложение будет в директории `dist/`.

## Настройка подключения к API

По умолчанию приложение подключается к API по адресу `http://localhost:8080`. Чтобы изменить URL API, отредактируйте файл `src/services/api.ts`.

# Charts Implementation

To fix the charts functionality, we need to install the latest version of the react-chartjs-2 package:

```bash
npm install react-chartjs-2@5.2.0
```

This will ensure compatibility with Chart.js version 4.x that we're using in the project.

## Troubleshooting

If you encounter errors with chart rendering:

1. Make sure you have both chart.js and react-chartjs-2 installed with compatible versions
2. Verify that ChartJS components are properly registered
3. If errors persist, the fallback tables will display the data instead of the charts 