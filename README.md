# RoseVault EMS — Employee Management System

A pink-themed Employee Management System built with **React**, **TypeScript**, **Vite**, **Chakra UI v3**, **React Router DOM**, and **Supabase**, featuring role-based access control (RBAC), field-level phone encryption, and form validation.

## Live Deployment & Test Credentials

- **Live URL:** https://rosevault-ems.onrender.com
- **GitHub Repository:** https://github.com/zyramaesialana8-web/RoseVault-EMS
- **Admin Test Account:**
  - **Email:** `admin@rosevault.com`
  - **Password:** `Admin123!`
- **Staff Test Account:**
  - **Email:** `staff@rosevault.com`
  - **Password:** `Staff123!`
- **Risk Assessment Plan:** See [`RISK_ASSESSMENT.md`](./RISK_ASSESSMENT.md)

## Key Features

- **Role-Based Access Control (RBAC):** Differentiates administrative and staff access across protected routes and UI views, including case-insensitive email checks (`ilike`) and admin management privileges.
- **Field-Level Encryption:** Encrypts sensitive employee `phone` values using `VITE_ENCRYPTION_KEY` prior to database writes and updates.
- **Employee & User Management:** Supports viewing, creating, updating, and managing employee records and user roles backed by Supabase.
- **Form Validation & UI Polish:** Provides inline input validation and a high-contrast pink-themed Chakra UI v3 interface built for responsive navigation.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **UI & Styling:** Chakra UI v3
- **Routing:** React Router DOM
- **Backend, Auth & Database:** Supabase

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_ENCRYPTION_KEY=your_encryption_key


Render Deployment Settings
Service Type: Static Site

Branch: main

Build Command: npm install && npm run build

Publish Directory: dist

Environment Variables: Configure VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_ENCRYPTION_KEY in Render

SPA Rewrite Rule: Set Source /*, Destination /index.html, and Action Rewrite so client-side routes work on page refresh