# WedPlan - Wedding Planning Platform

WedPlan is a role-based wedding planning web application built with Next.js, MongoDB, Better Auth, and Stripe Checkout. Customers can discover wedding venues and services, submit booking requests, pay via Stripe, and track or cancel pending bookings. Vendors can manage services, handle booking requests, and upgrade to a Premium subscription. Admins can oversee users, moderate services, and monitor platform transactions.

## Key Features

- Role-based access and dashboards for Customer, Vendor, and Admin
- Service discovery with search, category/location filtering, and price sorting
- Stripe Checkout integration for vendor subscriptions and booking payments with webhook verification
- Duplicate booking prevention and ownership-verified pending booking cancellation
- Free vendor active service limit (up to 3 active services) with Premium upgrade support
- Admin user blocking/unblocking, service approval/rejection, and read-only transaction monitoring

## Tech Stack

- Frontend & Full-Stack Framework: Next.js
- Authentication: Better Auth
- Database: MongoDB
- Payments: Stripe Checkout & Webhooks
- Image Hosting: ImgBB

## Installation & Running Locally

1. Clone the repository and install dependencies:
   npm install
2. Configure environment variables in `.env.local`:
   - `MONGODB_URI`
   - `MONGODB_DB_NAME`
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_APP_URL`
   - `IMGBB_API_KEY` (if used for image uploads)
3. Start the development server:
   npm run dev

## Links
- Client Repository Link:https://github.com/jannat056/wedplan-client.git 
- Server Repository Link:https://github.com/jannat056/wedplan-server.git
