# TITLES GEN

Генератор тайтлов для команды на базе `skill.md` и бесплатных моделей OpenRouter.

## Запуск за 3 шага

1. **Получи бесплатный API-ключ OpenRouter:**
   - Зарегистрируйся на [openrouter.ai](https://openrouter.ai/) и создай ключ в разделе Keys (карта не нужна).
2. **Пропиши свой скилл:**
   - Отредактируй файл `skill.md` в корне проекта — всё, что там написано, уходит модели как системная инструкция.
3. **Задеплой бесплатно на Vercel:**
   - Импортируй репозиторий на [vercel.com](https://vercel.com/) → добавь 3 переменные окружения (Environment Variables):
     - `OPENROUTER_API_KEY` — твой ключ OpenRouter
     - `OPENROUTER_MODEL` — например `venice/uncensored:free`
     - `ACCESS_PASSWORD` — общий пароль для команды
