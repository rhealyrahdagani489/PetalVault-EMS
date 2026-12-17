# Qualitative Risk Assessment Plan — RoseVault EMS

## 1. Purpose & Context

This Qualitative Risk Assessment Plan identifies, evaluates, and prioritizes
information security risks within the **RoseVault Employee Management System (EMS)**.

Because the system stores and processes Sensitive Personal Information (SPI)—such as
employee names, email addresses, and phone numbers—alongside user access roles,
this plan ensures technical controls align with actual threat likelihood and impact.

### 5×5 Likelihood–Impact Rating Scale
- **Risk Score:** `Likelihood (1–5) × Impact (1–5) = 1–25`
- **Action Thresholds:**
  - **Low (1–4):** Accept or monitor during routine maintenance.
  - **Medium (5–9):** Remediate within standard development cycle (60–90 days).
  - **High (10–15):** Prioritize remediation within 30 days; enforce strong controls.
  - **Critical (16–25):** Immediate remediation required before production use.

---

## 2. Asset Identification

1. **`ems-employees` Table (Database)**
   - Core repository storing employee identity records (`f_name`, `m_name`, `l_name`,
     `ext_name`, `email`, `phone`).

2. **Employee `phone` & `email` Fields (SPI)**
   - Sensitive personal contact data subject to privacy rules and unauthorized access.

3. **`ems-users` Table & Role Flags (`is_admin`)**
   - Governs administrative privileges and access boundaries across the system.

4. **Authentication & Protected Routes**
   - Controls session state across `/login`, `/dashboard`, `/employees`, and `/users`.

5. **Supabase REST API & Client Config**
   - Transport and environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`,
     `VITE_ENCRYPTION_KEY`) connecting the frontend to Supabase.

---

## 3. Threat, Vulnerability & 5×5 Risk Scoring Matrix

| Asset & Threat Scenario | Vulnerability | Likelihood (1–5) | Impact (1–5) | Score (L × I) | Rating & Action | Implemented Control & Justification |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **`ems-employees` (`phone`):** Unauthorized DB read or leak exposes phone numbers in plaintext. | Storing SPI (`phone`) unencrypted in Supabase. | 3 (Possible) | 4 (Major) | **12** | **High** — Fix within 30 days | **Client-side encryption (`VITE_ENCRYPTION_KEY`)** encrypts `phone` before both `INSERT` and `UPDATE`. |
| **`ems-employees` (`email` & `phone`):** Non-admin staff view or harvest employee contact details. | Missing column-level UI/role filtering on `/employees`. | 4 (Likely) | 3 (Moderate) | **12** | **High** — Fix within 30 days | **Role-Based Access Control (RBAC)** hides `email` and `phone` columns for non-admin users. |
| **`ems-users` & `/users` Route:** Non-admin user visits `/users` directly via URL to view or edit users. | Hiding nav links without enforcing route-level role guards. | 3 (Possible) | 5 (Catastrophic) | **15** | **High** — Fix within 30 days | **Route-level RBAC guard** restricts `/users` navigation and page access strictly to `admin` users. |
| **Auth & Protected Routes:** Unauthenticated user opens `/dashboard`, `/employees`, or `/users`. | Missing or bypassable session validation on protected routes. | 4 (Likely) | 4 (Major) | **16** | **Critical** — Immediate fix | **Authenticated Session Guard** verifies active session state and redirects guests to `/login`. |
| **Employee Add/Edit Form:** Malformed emails, bad phone formats, or empty fields corrupt records. | Missing client-side validation before database submission. | 4 (Likely) | 2 (Minor) | **8** | **Medium** — Standard cycle | **Structured Form Validation** checks required fields, email format, and phone format with inline feedback. |
| **Supabase API & Secrets:** Exposure of secret API keys or `.env` credentials in public GitHub. | Committing `.env` or using privileged secret keys in frontend code. | 2 (Unlikely) | 5 (Catastrophic) | **10** | **High** — Fix within 30 days | **`.gitignore` exclusion + Publishable Key isolation** keeps secrets out of Git and in Render env vars. |

---

## 4. Justification & Defense Summary

### 1. Why This Plan Was Created
- Even small-scale employee systems handle high-value personal data (`email` and `phone`).
- Using a 5×5 matrix prevents ad-hoc security choices and focuses effort on the highest risks first.

### 2. Scoring Rationale
- **Authentication bypass (Score 16 — Critical)** and **Unauthorized `/users` access (Score 15 — High)** scored highest because privilege escalation compromises the entire directory and user role structure.
- **Plaintext `phone` exposure (Score 12 — High)** and **Non-admin SPI visibility (Score 12 — High)** received Major/Moderate impact ratings because leaked contact data creates immediate privacy and phishing risks.
- **Input validation (Score 8 — Medium)** scored lower in impact because Supabase parameterized queries already prevent classic SQL injection, leaving data integrity as the main concern.

### 3. Prioritization & Control Defense
- Controls were prioritized by risk score:
  1. Lock down authentication and route-level RBAC (**Critical / High**).
  2. Enforce field-level `phone` encryption on create and update flows (**High**).
  3. Apply strict form validation to maintain clean employee records (**Medium**).