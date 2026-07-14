# Expensely — Technical Design Document (TDD)

## 1. System Architecture
Expensely follows a mobile-first, client-server architecture with robust offline capabilities.
*   **Client:** A React Native or Flutter mobile application.
*   **Backend:** A RESTful API built with Node.js/Express or ASP.NET Core.
*   **Database:** A relational (PostgreSQL) or NoSQL (MongoDB) database for cloud storage.
*   **Third-Party Integrations:** Firebase (Authentication), Tesseract.js (Client-side OCR processing).

## 2. Core Components
*   **Authentication Module:** Integrates with Firebase Auth for Google SSO and email/password login.
*   **OCR Processing Engine:** Utilizes Tesseract.js to scan images, extract text, and parse amounts/dates locally on the device before syncing.
*   **Sync Manager:** Handles local caching (using SQLite/AsyncStorage) and background synchronization with the backend when the network is available.
*   **Analytics Engine:** Aggregates transaction data and feeds it into Chart.js for rendering visual reports.
*   **Group Ledger:** Manages shared expenses, split logic (equal, percentage, exact amounts), and balances between users.

## 3. Proposed Database Schema (High-Level)
*   **Users:** `id`, `name`, `email`, `firebase_uid`, `created_at`
*   **Expenses:** `id`, `user_id`, `amount`, `category`, `date`, `receipt_image_url`, `is_synced`
*   **Groups:** `id`, `name`, `created_by`, `created_at`
*   **Group_Members:** `group_id`, `user_id`, `balance`
*   **Group_Expenses:** `id`, `group_id`, `paid_by`, `amount`, `split_details`

## 4. API Endpoints (RESTful)
*   `POST /api/auth/login` - Authenticate user
*   `GET /api/expenses` - Retrieve user expenses (with filtering/pagination)
*   `POST /api/expenses` - Create a new expense entry
*   `GET /api/groups/:id` - Get group details and balances
*   `POST /api/groups/:id/expenses` - Add a shared expense

## 5. Offline Sync Strategy
*   **Write Operations:** Saved locally first, marked as `pending_sync`. A background task attempts to push to the server.
*   **Read Operations:** Served from the local cache. Cache is updated seamlessly when new data is pulled from the server.
*   **Conflict Resolution:** Last-write-wins (LWW) based on timestamps.
