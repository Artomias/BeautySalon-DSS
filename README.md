# Інформаційна система підтримки прийняття рішень у сфері послуг

Цей репозиторій містить вихідний код веб-орієнтованої інформаційної системи, яка бізнес-процеси салону краси та включає модуль інтелектуального підбору послуг і спеціалістів на базі методу багатокритеріальної оптимізації TOPSIS.

## Основний функціонал

- **Каталог послуг та спеціалістів:** Перегляд доступних процедур, інформації про майстрів та їхній досвід роботи.
- **Система підтримки прийняття рішень:** Інтелектуальний підбір  комбінації "Послуга + Майстер" з використанням алгоритму **TOPSIS**. Алгоритм враховує побажання клієнта (ваги критеріїв: ціна, тривалість, ефективність, рівень дискомфорту та досвід майстра).
- **Бронювання візитів:** Система запису, що запобігає накладкам у розкладі та дозволяє записуватись як до конкретного спеціаліста, так і до будь-якого вільного.
- **Особистий кабінет:** Управління статусами записів.

## Технологічний стек

**Backend:**
- C# / .NET 8 (ASP.NET Core Web API)
- Entity Framework Core (Code-First, Fluent API)
- PostgreSQL

**Frontend:**
- React 18
- TypeScript
- Material UI (MUI v6)
- Axios

---

## Інструкція зі встановлення та запуску

### Попередні вимоги
Переконайтеся, що на вашому комп'ютері встановлено наступне програмне забезпечення:
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (версія 18 або вище)
- [PostgreSQL](https://www.postgresql.org/download/) (версія 14 або вище)

### 1. Налаштування Бази Даних
1. Відкрийте файл конфігурації бекенду `BeautySalon.API/appsettings.json`.
2. Знайдіть секцію `ConnectionStrings` та оновіть рядок підключення `DefaultConnection`, вказавши ваші реальні `Username` та `Password` для PostgreSQL:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Host=localhost;Port=5432;Database=BeautySalonDb;Username=postgres;Password=your_password"
   }
   ```
3. Відкрийте термінал у кореневій папці бекенду та виконайте міграції для створення таблиць у базі даних:
   ```bash
   dotnet ef database update --project BeautySalon.Infrastructure --startup-project BeautySalon.API
   ```

### 2. Запуск Backend-сервера
Перейдіть до папки основного API проєкту та запустіть його:
```bash
cd BeautySalon.API
dotnet run
```

### 3. Запуск Frontend-клієнта
```bash
cd frontend
npm install
npm start
```

---

## Структура проєкту
- /backend/BeautySalon.Core - Ядро системи (доменні сутності, DTO, інтерфейси).
- /backend/BeautySalon.Infrastructure - Робота з даними (DbContext, репозиторії, міграції).
- /backend/BeautySalon.Application - Бізнес-логіка (managers), калькулятор TOPSIS.
- /backend/BeautySalon.API - Контролери REST API, реалізація алгоритму підтримки прийняття рішень.
- /frontend - Клієнтська частина застосунку (React + MUI).
