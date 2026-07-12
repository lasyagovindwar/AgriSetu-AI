# 🌾 AgriSetu AI

> AI-powered smart supply chain platform that predicts food spoilage, monitors inventory health, and helps farmers, distributors, warehouses, retailers, and cloud kitchens reduce losses.

![License](https://img.shields.io/badge/License-MIT-green)
![React](https://img.shields.io/badge/Frontend-React-blue)
![Node.js](https://img.shields.io/badge/Backend-Node.js-success)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-blue)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6)

---

# 📖 Overview

AgriSetu AI is an intelligent supply-chain management platform designed to reduce food wastage by continuously monitoring perishable inventory.

Using AI-based spoilage prediction, live shipment tracking, inventory monitoring, and automated alerts, the system enables businesses to make better logistics decisions before products expire.

The platform is suitable for:

- 👨‍🌾 Farmers
- 🏭 Warehouses
- 🚚 Distributors
- 🛒 Retailers
- 🍽️ Cloud Kitchens

---

# ✨ Features

- 📦 Batch Management
- 🤖 AI Spoilage Prediction
- 📊 Real-Time Dashboard
- 🚚 Shipment Monitoring
- 🔔 Smart Alerts & Notifications
- 📈 Inventory Health Analysis
- 📉 Risk Score Calculation
- 👥 User Authentication
- 📱 Responsive Modern UI

---

# 🛠 Tech Stack

## Frontend

- React
- TypeScript
- Vite
- TanStack Query
- Tailwind CSS
- ShadCN UI
- Recharts

## Backend

- Node.js
- Express.js
- TypeScript

## Database

- PostgreSQL
- Drizzle ORM

## Validation

- Zod

## Authentication

- JWT
- bcrypt

## API

- REST API
- Orval API Code Generation

---

# 📂 Project Structure

```
artifacts/
    agrisetu-ai/      Frontend
    api-server/       Backend API

lib/
    api-client-react/
    api-spec/
    api-zod/
    db/

scripts/
```

---

# ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/lasyagovindwar/AgriSetu-AI.git
```

Go to the project

```bash
cd AgriSetu-AI
```

Install dependencies

```bash
pnpm install
```

---

# ▶️ Run the Project

Start Backend

```bash
pnpm --filter @workspace/api-server run dev
```

Start Frontend

```bash
pnpm --filter @workspace/agrisetu-ai run dev
```

---

# 🔑 Environment Variables

Create a `.env` file.

```env
DATABASE_URL=your_database_url
SESSION_SECRET=your_secret_key
```

---

# 🧪 Build Project

```bash
pnpm run build
```

---

# 📊 Workflow

```
Farmer
   ↓
Add Product Batch
   ↓
Warehouse Storage
   ↓
AI Predicts Spoilage Risk
   ↓
Shipment Monitoring
   ↓
Alerts Generated
   ↓
Dashboard Analytics
```

---

# 🚀 Future Improvements

- IoT Sensor Integration
- Weather Forecast Analysis
- SMS & Email Alerts
- Mobile Application
- Blockchain Traceability
- AI Demand Forecasting


---

⭐ If you like this project, don't forget to Star the repository!
