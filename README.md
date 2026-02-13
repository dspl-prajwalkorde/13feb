# Nexus Pulse - Leave Management System

A modern leave management system with role-based access control built with Flask and Next.js.

## Features

- 🔐 JWT Authentication
- 👥 Role-based access (Admin, HR, Employee)
- 📝 Leave application and approval workflow
- 📊 Leave balance tracking
- 📈 Transaction history
- ⚙️ Quota management by HR
- 🎨 Modern dark theme UI

## Tech Stack

**Backend:**
- Flask (Python)
- PostgreSQL
- SQLAlchemy
- Flask-JWT-Extended

**Frontend:**
- Next.js 16
- React
- Material-UI
- Axios

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your database credentials
flask db upgrade
python seeds/seed_master_data.py
python seeds/seed_users.py
flask run
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## Default Users

- **Admin**: admin@nexus.com / admin123
- **HR**: hr@nexus.com / hr123
- **Employee**: emp1@nexus.com / emp123

## Architecture

- **Backend**: Layered architecture (Models, Services, Routes)
- **Frontend**: Next.js with API routes as proxy
- **Database**: PostgreSQL with migrations
- **Auth**: JWT tokens with role-based permissions

## API Endpoints

### Authentication
- `POST /auth/login` - User login

### Leaves
- `POST /leaves/apply` - Apply for leave
- `GET /leaves/my` - Get user's leaves
- `GET /leaves/mybalance` - Get leave balance
- `GET /leaves/pending` - Get pending requests (HR)
- `GET /leaves/all` - Get all leave history (HR)
- `POST /leaves/{id}/approve` - Approve leave (HR)
- `POST /leaves/{id}/reject` - Reject leave (HR)
- `POST /leaves/adjust-quota` - Adjust leave quota (HR)

### HR
- `GET /leaves/employees` - Get all employees with balances
- `POST /hr/employees` - Create new employee

## License

MIT
