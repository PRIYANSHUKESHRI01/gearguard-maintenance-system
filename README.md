# GearGuard – The Ultimate Maintenance Tracker

GearGuard is an enterprise-grade maintenance management system (CMMS/ERP) built with modern web technologies. It enables operations teams to manage equipment assets, schedule preventive maintenance, track maintenance requests, and coordinate maintenance teams in a single, unified platform.

Designed with the principles of Odoo-style ERP systems, GearGuard provides a professional, scalable solution for organizations managing complex equipment lifecycles and maintenance workflows.

## Key Features

- **Equipment Asset Management** – Centralized registry of all equipment with serialization, departments, locations, and warranty tracking
- **Maintenance Request Lifecycle** – Full workflow from request creation through assignment, in-progress work, and completion
- **Preventive Maintenance Scheduling** – Calendar-based planning and scheduling of preventive maintenance tasks
- **Team-Based Assignment** – Organize technicians into maintenance teams by specialization or department; assign requests with smart routing
- **Real-Time Updates** – Instant UI updates across modules without manual page refresh
- **Enterprise-Grade UX** – Professional dashboard and module design inspired by industrial ERP systems
- **Operational Intelligence** – KPI dashboards showing equipment health, open requests, overdue tasks, and team workload

## Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS
- **Backend:** Next.js API Routes, Node.js
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Language:** TypeScript

## Architecture Overview

### Frontend Layer
Next.js App Router provides server-side rendering for performance and SEO. React components manage interactive UI elements, with Tailwind CSS ensuring responsive, professional design throughout.

### Backend Layer
Server Actions and API routes handle business logic, data validation, and request routing. Prisma ORM abstracts database operations and enforces data consistency.

### Data Layer
PostgreSQL provides reliable, scalable data persistence. Prisma schema defines the data model and relationships between Equipment, MaintenanceTeams, Technicians, and MaintenanceRequests.

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env.local`:
```
DATABASE_URL=postgresql://user:password@localhost:5432/gearguard
```

3. Run Prisma migrations to set up the database schema:
```bash
npx prisma migrate dev
```

4. (Optional) Open Prisma Studio to inspect and manage data:
```bash
npx prisma studio
```

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## Database

### PostgreSQL Setup
GearGuard uses PostgreSQL for data persistence. The application is designed to work with local PostgreSQL instances for development and is production-ready for cloud-hosted PostgreSQL services (RDS, Supabase, Azure Database, etc.).

### Prisma Schema
The database schema includes core models:
- **Equipment** – Asset records with metadata, departments, and team assignments
- **MaintenanceTeam** – Teams of technicians organized by specialization
- **Technician** – Individual team members responsible for maintenance work
- **MaintenanceRequest** – Maintenance tasks with lifecycle tracking

### Migrations
Prisma migrations ensure database schema consistency across environments. All schema changes are version-controlled and reproducible.

## Screens & Modules Overview

### Dashboard
Executive overview of system health, KPI cards (Active Equipment, Open Requests, Overdue Tasks, Upcoming Preventive), and request lifecycle visualization.

### Equipment
Comprehensive equipment registry with sortable columns, status filtering, quick actions, and links to detailed maintenance history for each asset.

### Maintenance Requests
Central hub for maintenance workflow. Create, assign, and track requests from initiation through completion. Kanban-style status view and priority management.

### Calendar
Preventive maintenance scheduling and planning interface. View upcoming maintenance windows, schedule new preventive tasks, and manage team availability.

### Teams
Maintenance team management and technician assignments. View team composition, equipment responsibility areas, and quick access to team-specific requests.

## Hackathon Note

GearGuard was built within a compressed timeframe with focus on core workflows, professional UX, and scalable architecture. The system prioritizes essential maintenance management features while maintaining enterprise-grade code quality and design polish. The modular architecture supports future expansion with additional modules, reporting, and integrations without requiring fundamental restructuring.

## License

Proprietary – Hackathon Project
