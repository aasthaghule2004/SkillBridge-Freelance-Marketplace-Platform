# SkillBridge

SkillBridge is organized as a two-part workspace:

- `backend` - Laravel 12 API/application backend
- `frontend` - Vite React frontend

## Development

Install dependencies in each app, then run the servers in separate terminals.

```bash
cd backend
composer install
npm install
php artisan serve
```

```bash
cd frontend
npm install
npm run dev
```

The frontend expects the backend at `http://127.0.0.1:8000` by default. Override it with `VITE_API_BASE_URL` in `frontend/.env`.
