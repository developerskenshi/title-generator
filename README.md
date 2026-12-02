# OF Titles Generator (0 $ для команды ~30 человек)

Генератор английских adult-тайтлов для OnlyFans на базе твоего `skill.md` и бесплатных uncensored-моделей OpenRouter.

## Запуск за 3 шага

1. **Получи бесплатный API-ключ OpenRouter:**
   - Зарегистрируйся на [openrouter.ai](https://openrouter.ai/) и создай ключ в разделе Keys (карта не нужна).
2. **Пропиши свой скилл:**
   - Отредактируй файл `skill.md` в корне проекта — всё, что там написано, уходит модели как системная инструкция.
3. **Задеплой бесплатно на Vercel:**
   - Залей папку на GitHub → импортируй в [vercel.com](https://vercel.com/) → добавь 3 переменные окружения (Environment Variables):
     - `OPENROUTER_API_KEY` — твой ключ OpenRouter
     - `OPENROUTER_MODEL` — например `venice/uncensored:free`
     - `ACCESS_PASSWORD` — общий пароль для команды

## Локальный запуск
```bash
cp .env.example .env.local
# впиши свой OPENROUTER_API_KEY и ACCESS_PASSWORD в .env.local
npm install
npm run dev
```
