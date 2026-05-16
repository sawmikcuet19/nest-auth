# NestJS Authentication & Task Management System

A production-ready authentication and task management backend built with **NestJS**, **Drizzle ORM**, and **PostgreSQL**. This project implements modern security practices, including JWT-based authentication with refresh tokens, email verification, and role-based access control.

> [!NOTE]
> This project was developed following a YouTube tutorial and is intended for educational purposes.

---

## 🚀 Features

- **Robust Authentication**: 
    - Secure Login/Registration.
    - JWT-based authentication (Access & Refresh Tokens).
    - Tokens delivered via HTTP-only Cookies.
- **Email Services (via Resend)**:
    - Email Verification upon registration.
    - Password Reset functionality.
- **Authorization**:
    - Role-Based Access Control (RBAC) with `admin` and `user` roles.
    - Custom Guards and Decorators.
- **Task Management**:
    - CRUD operations for personal tasks.
    - Database relationships using Drizzle ORM.
- **Developer Experience**:
    - Auto-generated **Swagger** API documentation.
    - Global Validation Pipes for DTOs.
    - Global Exception Filters for clean error handling.
- **Security**:
    - Password hashing using `bcryptjs`.
    - Rate limiting using `@nestjs/throttler`.

---

## 🛠️ Tech Stack

- **Framework**: [NestJS](https://nestjs.com/) (v11)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (Hosted on [Neon](https://neon.tech/))
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Mailing**: [Resend](https://resend.com/)
- **Documentation**: [Swagger UI](https://swagger.io/tools/swagger-ui/)
- **Package Manager**: `pnpm`

---

## 📋 Prerequisites

Before running this project, ensure you have:
- Node.js installed.
- `pnpm` installed (`npm i -g pnpm`).
- A Neon PostgreSQL database instance.
- A Resend API key.

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory (one is already provided in this repository for reference):

```env
DATABASE_URL=your_postgresql_connection_string
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
RESEND_API_KEY=your_resend_api_key
APP_URL=http://localhost:3000
PORT=3000
```

---

## 🛠️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd nestjs-auth
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Database Migration**:
   ```bash
   # Generate migrations
   pnpm run db:generate
   
   # Push schema to database
   pnpm run db:push
   ```

---

## 🏃 Running the App

```bash
# Development mode
pnpm run start:dev

# Production mode
pnpm run start:prod
```

Once running, the application will be available at:
- **API Base**: `http://localhost:3000/api`
- **Swagger Docs**: `http://localhost:3000/api/docs`

---

## 📖 API Documentation

The project uses Swagger to document all endpoints. Access the documentation at `/api/docs` to test registration, login, and task management directly from the browser.

---

## 📜 License

This project is [MIT licensed](LICENSE).

---

## 🤝 Attribution

This project is based on a YouTube tutorial. Credits to the original creator for the educational content and architecture patterns.
