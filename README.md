# PetalVault EMS — Employee Management System

A botanical-themed Employee Management System built with **React**, **TypeScript**, **Vite**, **Chakra UI v3**, **React Router DOM**, and **Supabase**, featuring role-based access control (RBAC), field-level phone encryption, full employee and system user CRUD, and inline form validation.

## Live Deployment & Test Credentials

- **Live URL:** `https://petalvault-ems.onrender.com` *(update with your actual Render URL once deployed)*
- **GitHub Repository:** `https://github.com/rhealyrahdagani489/PetalVault-EMS` *(update if your repo URL differs)*
- **Admin Test Account:**
  - **Email:** `admin@petalvault.app`
  - **Password:** `Petal1234`
- **Secondary Admin Account:**
  - **Email:** `admin2@petalvault.app`
  - **Password:** `PetalAdmin2026!`
- **Risk Assessment Plan:** See [`RISK_ASSESSMENT.md`](./RISK_ASSESSMENT.md)

## Key Features

- **Role-Based Access Control (RBAC):** Differentiates administrative and standard staff access across protected routes and UI views using case-insensitive email checks (`ilike`) against the `ems-users` table.
- **Field-Level Encryption:** Encrypts sensitive employee `phone` values using `VITE_ENCRYPTION_KEY` prior to database writes and updates.
- **Employee & System User Management:** Supports viewing, creating, updating, and deleting records in `employees` and `ems-users` backed by Supabase REST and Auth, including search, Admin/Staff role filters, copy-email actions, and inline delete confirmation.
- **Form Validation & Botanical UI:** Provides inline input validation and a responsive Chakra UI v3 interface styled with a **botanical sage (`#3D6B59`)**, **soft petal blush (`#F4DCE2`)**, and **warm ivory (`#F9F8F4`)** palette.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **UI & Styling:** Chakra UI v3
- **Routing:** React Router DOM
- **Backend, Auth & Database:** Supabase (PostgreSQL, PostgREST, GoTrue Auth)

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
VITE_SUPABASE_URL=[https://nktryglqmxwwabzwmowp.supabase.co](https://nktryglqmxwwabzwmowp.supabase.co)
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_ENCRYPTION_KEY=PetalVault-Secret-Key-2026!



Render Deployment Settings
Service Type: Static Site

Branch: main

Build Command: npm install && npm run build

Publish Directory: dist

Environment Variables: Configure VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_ENCRYPTION_KEY in Render

SPA Rewrite Rule: Set Source /*, Destination /index.html, and Action Rewrite so client-side routes work on page refresh