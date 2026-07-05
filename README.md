# 💰 Loan EMI Tracker

A modern, full-featured **Loan EMI Tracker** web application built with **React 19**, **Vite**, and **Tailwind CSS**. Track loans, manage members, view EMI schedules, generate reports, and monitor repayment progress — all from a clean dashboard.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Available Scripts](#-available-scripts)
- [Pages Overview](#-pages-overview)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

- 🔐 **Login / Authentication** — Secure login page to access the app
- 📊 **Dashboard** — Overview of all active loans, EMIs due, and key statistics
- 📁 **Loans Management** — Add, view, and manage all loans
- 🔍 **Loan Detail** — Deep-dive into individual loan info, EMI schedule, and payment history
- 👥 **Members** — Manage borrowers/members linked to loans
- 📈 **Reports** — Visual reports and summaries for loan repayment progress

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [React](https://react.dev/) | 19.x | UI Library |
| [Vite](https://vitejs.dev/) | 8.x | Build tool & dev server |
| [Tailwind CSS](https://tailwindcss.com/) | 4.x | Styling |
| [React Router DOM](https://reactrouter.com/) | 7.x | Client-side routing |
| [Lucide React](https://lucide.dev/) | Latest | Icons |
| [Vitest](https://vitest.dev/) | Latest | Unit testing |

---

## 📁 Project Structure

```
loan-emi-tracker/
├── public/                  # Static assets (favicon, images)
├── src/
│   ├── assets/              # Images, SVGs used in components
│   ├── components/          # Reusable UI components
│   │   ├── AppShell.jsx     # Main layout wrapper (sidebar + topbar)
│   │   ├── Badge.jsx        # Status badge component
│   │   ├── Button.jsx       # Reusable button
│   │   ├── EmptyState.jsx   # Empty list placeholder
│   │   ├── Input.jsx        # Form input component
│   │   └── StatCard.jsx     # Dashboard stat card
│   ├── data/                # Static/mock data files
│   ├── pages/               # Page-level components
│   │   ├── Dashboard.jsx    # Main dashboard page
│   │   ├── LoanDetail.jsx   # Single loan detail view
│   │   ├── Loans.jsx        # All loans list
│   │   ├── Login.jsx        # Login / auth page
│   │   ├── Members.jsx      # Members management page
│   │   └── Reports.jsx      # Reports & analytics page
│   ├── utils/               # Helper functions & utilities
│   ├── App.jsx              # Root component with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── index.html               # HTML entry point
├── vite.config.js           # Vite configuration
├── eslint.config.js         # ESLint configuration
├── package.json             # Dependencies & scripts
└── README.md                # You are here!
```

---

## ✅ Prerequisites

Before you begin, make sure you have the following installed on your machine:

### 1. Node.js (v18 or higher)

Download and install from 👉 https://nodejs.org/

To verify installation, open your terminal and run:
```bash
node --version
# Expected output: v18.x.x or higher

npm --version
# Expected output: 9.x.x or higher
```

### 2. Git

Download from 👉 https://git-scm.com/

To verify:
```bash
git --version
# Expected output: git version 2.x.x
```

---

## 🚀 Getting Started

Follow these steps **in order** to get the project running on your local machine.

### Step 1 — Clone the Repository

```bash
git clone https://github.com/Pranav26-ux/Loan-EMI-Tracker.git
```

This will download the project into a folder called `Loan-EMI-Tracker`.

### Step 2 — Navigate into the Project Folder

```bash
cd Loan-EMI-Tracker
```

> 💡 All commands from this point must be run **inside this folder**.

### Step 3 — Install Dependencies

```bash
npm install
```

This reads `package.json` and downloads all required packages into a `node_modules/` folder.

> ⏳ This may take 1–2 minutes on first run.

### Step 4 — Start the Development Server

```bash
npm run dev
```

You should see output like:

```
  VITE v8.x.x  ready in 300 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 5 — Open in Browser

Open your browser and go to:
```
http://localhost:5173
```

🎉 The app is now running! You should see the **Login page**.

---

## 📜 Available Scripts

All scripts are run using `npm run <script-name>` from inside the project folder.

| Script | Command | Description |
|---|---|---|
| **dev** | `npm run dev` | Starts local dev server at `http://localhost:5173` with hot reload |
| **build** | `npm run build` | Builds the app for production into the `dist/` folder |
| **preview** | `npm run preview` | Preview the production build locally before deploying |
| **lint** | `npm run lint` | Runs ESLint to check for code style/errors |
| **test** | `npm run test` | Runs all unit tests once using Vitest |
| **test:watch** | `npm run test:watch` | Runs tests in watch mode (re-runs on file change) |

### Example Usage

```bash
# Run the app in development mode
npm run dev

# Check for any code errors
npm run lint

# Run tests
npm run test

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 📄 Pages Overview

| Page | Route | Description |
|---|---|---|
| Login | `/` | Authentication screen to enter the app |
| Dashboard | `/dashboard` | Overview stats: total loans, EMIs due, collections |
| Loans | `/loans` | Full list of loans with filters and add new loan |
| Loan Detail | `/loans/:id` | Detailed EMI schedule and payment history for one loan |
| Members | `/members` | Add and manage borrower profiles |
| Reports | `/reports` | Charts and summaries of repayment performance |

---

## 🤝 Contributing

Contributions are welcome! Here's how to contribute:

```bash
# 1. Fork the repo on GitHub

# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/Loan-EMI-Tracker.git
cd Loan-EMI-Tracker

# 3. Create a new branch for your feature
git checkout -b feature/your-feature-name

# 4. Make your changes, then stage them
git add .

# 5. Commit your changes
git commit -m "feat: describe what you added"

# 6. Push to your fork
git push origin feature/your-feature-name

# 7. Open a Pull Request on GitHub
```

---

## 📝 License

This project is open source. Feel free to use, modify, and distribute it.

---

> Built with ❤️ by [Pranav26-ux](https://github.com/Pranav26-ux)
