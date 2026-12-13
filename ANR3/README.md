# AN 3 — задания 1–5

Материалы:

- https://github.com/yaroslavrychikin-crypto/log_test_safe/blob/main/angular/zadachi5_6_7.md
- https://github.com/yaroslavrychikin-crypto/log_test_safe/blob/main/angular/5_6a.md
- https://github.com/yaroslavrychikin-crypto/log_test_safe/blob/main/angular/7a.md

## Запуск

Установить зависимости: `npm install`.

В первом терминале запустить локальный API:

```bash
npm run api
```

Во втором терминале запустить Angular:

```bash
npm start
```

Приложение: http://localhost:4200
API: http://localhost:3000/posts

`json-server` читает три поста из `db.json`. Задержка ответа 300 мс позволяет увидеть
состояние «Загрузка...». Чтобы проверить обработку ошибки, остановите API (Ctrl+C)
и обновите страницу `/posts`.

## Реализовано

1. Standalone-компоненты главной и контактов, RouterLink, RouterOutlet и перенаправление
   неизвестного адреса на главную. Провайдеры роутера и HttpClient подключены через
   `appConfig`, переданный в `bootstrapApplication` в `main.ts`.
2. Страница `/posts`: GET-запрос к локальному API, загрузка, ошибка, пустое состояние
   и карточки постов через `@for`.
3. Страница `/create`: Reactive-форма с обязательными полями `title` (от 3 символов)
   и `body` (от 10 символов). Ошибки появляются после касания полей; невалидная форма
   блокирует кнопку.
4. Отправка формы сохраняет пост через POST-запрос в `db.json`. После успеха
   появляется «Пост создан» и форма очищается. При ошибке введённые данные
   сохраняются для повторной отправки. Новый пост виден при переходе на `/posts`.

Маршруты: `/`, `/contacts`, `/posts`, `/create`.
Стили списка и формы сохранены из учебных примеров. Дополнительное оформление не добавлено.

## Проверка

```bash
npm test -- --watch=false
npm run build
```

Готовая сборка: `dist/an-3/browser`.

## Задание 5 — мини-блог

На главной добавлено описание блога. У каждой карточки есть кнопка «Удалить»:
она выполняет DELETE-запрос и убирает пост из списка после ответа сервера.
При ошибке пост остаётся в списке и появляется сообщение об ошибке.

Проверить production-версию:

```bash
npm run build -- --configuration production
npm run preview
```

Откройте http://127.0.0.1:8080. API должен быть запущен отдельной командой
`npm run api` на порту 3000. Preview раздаёт файлы из `dist/an-3/browser`,
неизвестные пути передаёт на index.html для маршрутизации Angular.
