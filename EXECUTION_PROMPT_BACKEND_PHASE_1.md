# Execution Prompt — Backend Phase 1: Laravel Foundation and Account API

Phase 1 is approved for Laravel with MySQL 8+ and bearer tokens via Laravel Sanctum. Use the role/domain decisions in `docs/SOT.md`, `docs/API_CONTRACT.md`, and `docs/ERD.md`; these replace older Express/MySQL prompt assumptions.

## Scope

- Create an isolated `backend/` Laravel application; do not change the React/Vite frontend.
- Configure MySQL from environment variables only; do not commit `.env` or credentials.
- Add Sanctum bearer-token login, logout, and authenticated current-user endpoints.
- Add Owner/Admin role representation and server-side role middleware for the account routes.
- Add self-profile and self-password endpoints.
- Keep account creation/bootstrap explicit and safe; do not seed a known default password.
- Add the API health endpoint, focused tests, and minimal operational documentation.
- Do not implement product, supplier, stock transaction, stock opname, restock, report, or notification module endpoints in this phase.

## Rules

- Read `AGENTS.md`, `docs/SOT.md`, `docs/API_CONTRACT.md`, and `docs/ERD.md` before editing.
- Do not alter the frontend or its dependencies.
- No production database, real customer data, gateway calls, or secrets in source control.
- Do not add demo user credentials to seeders, docs, or UI.
- Fail clearly for missing required configuration; do not use success-shaped fallbacks.
- Keep database access parameterized and use Laravel validation/password hashing.
- Stop after Phase 1 and request approval before any inventory-module phase.

## Acceptance

- Laravel app runs with valid environment configuration and reports configuration/database failures explicitly.
- MySQL connection settings use `DB_CONNECTION=mysql`; health reports `ok` only after a real `SELECT 1`.
- Login issues a Sanctum bearer token; logout revokes only the active token; `/auth/me` returns the authenticated user without secrets.
- Owner/Admin roles and self-account routes are covered by tests, including unauthorized access.
- Frontend build remains unaffected.
