# 🪙 Expensely — Project Requirements

Expensely is a smart, mobile-first expense tracking application designed to simplify personal and group finance management. Using Optical Character Recognition (OCR), users can digitize physical receipts instantly. It caters to individuals, roommates, and travel groups, offering real-time insights, budget tracking, and seamless cross-device synchronization. It is designed to work robustly whether online or offline.

---

## ⚡ Key Features

*   **📷 Receipt Scanner with OCR**
    *   *Description:* Snap photos of physical bills and extract critical receipt data automatically.
    *   *Technology:* Powered by **Tesseract.js** for client-side text extraction.
*   **📂 Categorized Tracking**
    *   *Description:* Automatic categorization of transactions into predefined folders/tags (e.g., Food, Travel, Utilities, Entertainment).
*   **📊 Visual Reports & Analytics**
    *   *Description:* High-quality, interactive daily and monthly spending charts to deliver actionable insights.
    *   *Technology:* Visualizations built using **Chart.js**.
*   **👥 Group Expense Management**
    *   *Description:* Shared ledgers for trips, roommate groups, or shared households with custom split logic.
*   **🔄 Cross-Device Sync**
    *   *Description:* Cloud synchronization to access and update financial logs from any mobile device.
*   **📶 Offline Mode First**
    *   *Description:* Local storage support enabling full tracking capability without active internet access, syncing back once online.
*   **🔒 Secure Authentication**
    *   *Description:* Secure login using **Firebase Authentication**, featuring Google single sign-in (SSO).
*   **🎯 Budgeting & Alerts**
    *   *Description:* Set customizable monthly budget limits and receive real-time notifications when approaching thresholds.

---

## 🛠️ Architecture & Tech Stack

| Layer | Recommended Technologies |
| :--- | :--- |
| **Frontend** | React Native *or* Flutter (Mobile-First) |
| **Backend** | Node.js (with Express) *or* ASP.NET Core |
| **Database** | MongoDB *or* PostgreSQL |
| **Authentication** | Firebase Auth (with Google Login) |
| **OCR Engine** | Tesseract.js |
| **Data Visualization** | Chart.js |
| **Storage & Offline Sync** | Local Storage (e.g., SQLite, Hive, Async Storage) |

---

## 📅 Roadmap & Milestones (Proposed)
1. **Phase 1: Foundation & Auth** - Firebase integration and login screens.
2. **Phase 2: Local Core Tracking** - Offline tracking, local database, and manual input.
3. **Phase 3: OCR Integration** - Tesseract.js integration for receipt scanning.
4. **Phase 4: Group & Sync** - Backend creation, database deployment, and group sync API.
5. **Phase 5: Analytics & Budgeting** - Chart.js integration and budget alerts.

---
*Note: This document has also been successfully synchronized with the [Notion page](https://app.notion.com/p/EXPENSELY-3979eeabf0b3806fa62fe44d7b5c8af9).*
