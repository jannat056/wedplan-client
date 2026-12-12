# WedPlan Client

WedPlan is a role-based wedding planning web application where customers can browse and filter wedding services and venues, view service details, submit and manage booking requests, complete payments, and access role-specific dashboards for customers, vendors, and administrators.

## Important Features

- Public service and venue discovery with filtering and sorting (`/`, `/services`, `/services/[id]`, `/categories`, `/venues`, `/planning-tools`)
- Authentication flows including credential sign-in/sign-up, `/sign-up` redirect to `/signup`, phone OTP routes, and Better Auth endpoints (`/api/auth/*`)
- Role-based dashboards for customers, vendors, and admins (`/dashboard`, `/dashboard/customer`, `/dashboard/vendor`, `/dashboard/admin`)
- Booking creation and cancellation (`/bookings`, `/api/bookings`, `/api/bookings/[id]`), profile management (`/api/profile`), and transaction tracking (`/api/transactions`)
- Stripe checkout and webhook support (`/api/stripe/*`) with Sonner toast notifications and Framer Motion animations

## Technology Stack

- Framework: Next.js 16.4.6 (App Router)
- UI Library: React 19.3.0
- Styling: Tailwind CSS 4.3.3, `@tailwindcss/turbopack`, `tw-animate-css`, `@base-ui/react`, `class-variance-authority`
- Authentication & Data: Better Auth 1.7.29, MongoDB 7.9.1
- Animations, Icons & Notifications: Framer Motion 14.14.0, Lucide React, Sonner
- Email: Resend 6.41.0
- Tooling & Language: TypeScript / JavaScript, ESLint 9

## Project Structure

```text
wedplan-client/
|-- components.json
|-- eslint.config.mjs
|-- next.config.ts
|-- next-env.d.ts
|-- package.json
|-- README.md
|-- tsconfig.json
|-- public/
`-- src/
    |-- app/
    |   |-- page.jsx
    |   |-- layout.jsx
    |   |-- globals.css
    |   |-- api/
    |   |   |-- admin/
    |   |   |-- auth/
    |   |   |-- bookings/
    |   |   |-- profile/
    |   |   |-- services/
    |   |   |-- stripe/
    |   |   |-- transactions/
    |   |   `-- users/
    |   |-- bookings/
    |   |   `-- page.jsx
    |   |-- categories/
    |   |   `-- page.jsx
    |   |-- dashboard/
    |   |   |-- page.jsx
    |   |   |-- admin/
    |   |   |   `-- page.jsx
    |   |   |-- customer/
    |   |   |   `-- page.jsx
    |   |   `-- vendor/
    |   |       `-- page.jsx
    |   |-- planning-tools/
    |   |   `-- page.jsx
    |   |-- services/
    |   |   |-- page.jsx
    |   |   `-- [id]/
    |   |       `-- page.jsx
    |   |-- sign-in/
    |   |   `-- page.jsx
    |   |-- sign-up/
    |   |   `-- page.jsx
    |   |-- signup/
    |   |   `-- page.jsx
    |   `-- venues/
    |       `-- page.jsx
    |-- components/
    |   |-- CancelBookingButton.jsx
    |   |-- DashboardShell.jsx
    |   |-- Footer.jsx
    |   |-- LocalPaymentModalOrForm.jsx
    |   |-- Navbar.jsx
    |   `-- ToastProvider.jsx
    |-- data/
    |   |-- services.js
    |   `-- venues.js
    `-- lib/
        |-- api.js
        |-- auth-client.js
        |-- auth.js
        |-- mongodb.js
        |-- serviceFilterSort.js
        |-- userGuard.js
        `-- vendorSubscription.js
       
       ## Repositories

- Client Repository: https://github.com/jannat056/wedplan-client.git
- Server Repository: https://github.com/jannat056/wedplan-server.git

## Environment Variables

Configure the required environment variables in `.env.local` for local development and in your hosting platform (such as Vercel) for production. Do not commit `.env` or `.env.local` files or secret keys to GitHub.

- `MONGODB_URI` - MongoDB connection string
- `BETTER_AUTH_SECRET` - Secret key for Better Auth
- `BETTER_AUTH_URL` - Base URL of the application
- Backend API URL - Base URL of the server/API endpoints
- Google OAuth credentials (if Google sign-in is enabled)
- Stripe keys and webhook secret (if Stripe checkout/webhooks are configured)
- ImgBB API key (if image uploads use ImgBB)
- `RESEND_API_KEY` - API key for Resend email delivery

## Installation & How to Run Locally

1. Clone the repository and navigate to the client directory:

   ```bash
   git clone [https://github.com/jannat056/wedplan-client.git](https://github.com/jannat056/wedplan-client.git)
   cd wedplan-client

   Install dependencies:

Bash
npm install
Create .env.local and add the required environment variables.

Run the development server:

Bash
npm run dev
Build and run the production bundle locally:

Bash
npm run build
npm run start