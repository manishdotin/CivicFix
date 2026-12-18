# CivicFix – AI-Powered Civic Issue Reporting & Management System

![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-8A2BE2?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge)
![Lucide](https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white)

CivicFix is a full-stack civic issue reporting and management platform designed to make urban communities more connected, transparent, and accountable. It enables citizens to report public infrastructure problems, track complaint progress, and stay informed while administrators and ward engineers manage verification, assignments, and resolutions through dedicated dashboards.

From potholes and overflowing garbage to damaged streetlights and water leakage, CivicFix brings the entire civic grievance redressal process into one platform.

## 📸 Project Preview

<!-- Add your project screenshot below -->
![CivicFix Preview](screenshots/civicfix.jpg)

## ✨ Key Features

### 👤 Citizen Portal
- Register and securely log in.
- Report civic issues with descriptions, categories, locations, and photo evidence.
- Automatically receive AI-assisted category and priority suggestions.
- Track submitted complaints and their status history.
- View issue locations on an interactive map.
- Upvote issues and participate through comments.
- Receive visibility into official updates and resolutions.

### 🛡️ Administrator Dashboard
- Review and verify submitted complaints.
- Approve or reject reports with appropriate feedback.
- Detect potential duplicate complaints based on geographical proximity.
- Assign approved issues to ward engineers.
- Manage users, departments, and engineer assignments.
- Monitor civic issue statistics and resolution performance.
- Access analytics and authentication monitoring.

### 🔧 Ward Engineer Portal
- View assigned civic work orders.
- Track assigned issues and their priorities.
- Update work progress.
- Mark issues as resolved with a resolution note and completion photo.
- Maintain a verifiable record of completed work.

### 🤖 AI-Powered Features
- Automatic civic issue category classification.
- Priority and department suggestions.
- Conversational AI assistant for querying civic issue information.
- Natural-language intent recognition.
- Database-backed analytical responses.
- Role-aware information access.

### 🗺️ Interactive Maps & Analytics
- Interactive maps powered by Leaflet.
- Location-based issue visualization.
- Marker clustering for better map navigation.
- Heatmap visualization.
- Duplicate-coordinate handling.
- Ward-wise issue distribution.
- Category and status analytics.
- Monthly reporting trends and resolution statistics.

### 🎨 Modern User Interface
- Emerald-themed liquid glassmorphism design.
- Responsive layouts for desktop and mobile.
- Light and dark theme support.
- Interactive dashboards and data visualizations.
- Reusable UI components and smooth transitions.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, Vite |
| Styling | Tailwind CSS 4, Custom CSS |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | SQLite |
| ORM | Prisma |
| Authentication | JWT, bcryptjs |
| Validation | Express Validator |
| Security | Helmet, CORS, Express Rate Limit |
| API Communication | Axios |
| Maps | Leaflet, MarkerCluster, Heatmap |
| Charts | Recharts |
| AI | Custom NLP Classification & Conversational Query Engine |

## 🔄 Issue Management Workflow

CivicFix follows a structured five-stage complaint lifecycle.

1. **Pending Approval:** A citizen submits a civic complaint.
2. **Open:** An administrator verifies and approves the complaint.
3. **Assigned:** The complaint is assigned to a suitable ward engineer.
4. **In Progress:** The engineer begins the repair or maintenance work.
5. **Resolved:** The engineer completes the work and submits a resolution note with photo evidence.

Administrators can also reject reports with a recorded reason.

Every status transition is maintained in an issue history for accountability and tracking.

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Citizen (USER) | Report issues, upload evidence, comment, upvote and track complaints. |
| Administrator (ADMIN) | Verify reports, manage users, assign engineers and monitor analytics. |
| Ward Engineer (ENGINEER) | Manage assigned work orders and update resolution status. |

## 🚀 Getting Started

Follow these steps to run CivicFix locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (v18 or later)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/manishdotin/CivicFix.git
cd civicfix
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

Add the following configuration:

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
CLIENT_ORIGIN="http://localhost:5173"
NODE_ENV="development"
```

Generate the Prisma client and initialize the database:

```bash
npx prisma generate
npx prisma db push
```

Seed the database with sample data:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser to access CivicFix.

## 🔐 Demo Accounts

The project includes seeded demo accounts for exploring different user roles.

| Role | Email | Password |
|---|---|---|
| Citizen | user@civicfix.in | user123 |
| Administrator | admin@civicfix.in | admin123 |
| Ward Engineer | engineer@civicfix.in | engineer123 |

Additional engineer accounts:

- engineer.water@civicfix.in
- engineer.roads@civicfix.in
- engineer.electrical@civicfix.in

Password for additional engineer accounts: `engineer123`.

*These credentials are intended only for local project demonstration.*

## 📂 Project Structure

```text
civicfix/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── dev.db
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── uploads/
│   ├── seed.js
│   ├── seed-analytical-data.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── img/
│   │
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── docs/
│   ├── deployment.md
│   ├── ppt-outline.md
│   └── report-draft.md
|
├── screenshots/
│   └── civicfix.jpg
│
├── scripts/
├── synopsis.md
├── VERSION.txt
└── README.md
```

## 🔒 Security & Reliability

- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based route authorization.
- Input validation using Express Validator.
- HTTP security headers through Helmet.
- API rate limiting.
- Controlled CORS configuration.
- Structured error handling.
- Database-backed issue status history.

## 🧪 Testing

The backend includes an automated test suite for the conversational AI service.

Run it using:

```bash
cd backend
npm test
```

## 🌱 Future Improvements

- Real-time notifications through email and SMS.
- Integration with official municipal services.
- Advanced image-based duplicate issue detection.
- Native mobile application.
- Expanded geographical analytics and ward-level GIS integration.

## 🎯 Project Objective

CivicFix aims to bridge the communication gap between citizens and municipal authorities by providing a centralized, transparent, and technology-driven civic issue management system.

The project demonstrates how modern full-stack development, AI-assisted classification, interactive geographical visualization, and role-based workflows can work together to improve civic accountability.

---

**CivicFix – Report. Track. Resolve.**

*Built as a full-stack academic project.*
