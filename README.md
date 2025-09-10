# L&D Overlay - Labor & Delivery EMR System

A modern Labor & Delivery unit board and delivery wizard system built with React + FastAPI + PostgreSQL.

## Quick Start

1. **Clone and navigate:**
   ```bash
   cd ld-overlay
   ```

2. **Copy environment file:**
   ```bash
   cp infra/env.example .env
   ```

3. **Start all services:**
   ```bash
   make up
   ```

4. **Seed demo data:**
   ```bash
   make seed
   ```

5. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs
   - pgAdmin: http://localhost:5050 (admin@admin.com / admin)

## Demo Users

- **RN**: `rn@test.com / rn123`
- **OB**: `ob@test.com / ob123`
- **Clerk**: `clerk@test.com / clerk123`
- **Educator**: `educator@test.com / edu123`
- **Admin**: `admin@test.com / admin123`

## Features

### Unit Board
- Kanban-style patient flow (Triage → Admitted → L&D → OR → Recovery → Postpartum → Discharged)
- Drag & drop patient transfers
- Real-time status updates
- Patient cards with GA, G/P, dilation, membranes, flags

### Delivery Wizard
- Step-by-step delivery documentation
- Maternal & Labor tracking
- Multi-baby support (A/B/C)
- APGAR timers with notifications
- Staff & instrument counts
- Validation with hard-stops

### Exports
- PDF delivery summaries
- BORN CSV export (one row per baby)

## Architecture

- **Frontend**: React 18 + Vite + Tailwind CSS + Zustand
- **Backend**: FastAPI + SQLAlchemy + Alembic
- **Database**: PostgreSQL 16
- **Auth**: JWT with role-based access control

## Commands

```bash
make up          # Start all services
make down        # Stop all services
make seed        # Load demo data
make logs        # View logs
make clean       # Clean containers and volumes
make backend     # Backend shell
make frontend    # Frontend shell
```

## API Documentation

See `/docs/api-contract.md` for complete API specification.

## Development

- Backend runs on port 8000 with auto-reload
- Frontend runs on port 5173 with HMR
- Database runs on port 5432
- pgAdmin runs on port 5050

## Security

- JWT tokens expire after 8 hours
- Role-based permissions (RN, OB, CLERK, EDUCATOR, ADMIN)
- Full audit logging of all mutations
- Input validation and sanitization