# BaoTrack
## Public Transportation Management System

**Developed by OusioThera**

BaoTrack is a web-based public transportation management system designed to organize and simplify transportation operations. It provides tools for managing routes, fares, vehicles, drivers, dispatch assignments, permits, passenger queues, and commuter concerns.

The system supports five user roles: Administrator, Commuter, Dispatcher, TODA, and Driver. Each role has access to features based on its responsibilities.

---

## 1. System Features

### Administrator
- View system statistics and operational summaries.
- Manage registered user accounts.
- Create, update, activate, and deactivate accounts.
- Permanently delete eligible inactive accounts.
- Manage commuter transportation disputes.
- Monitor routes, fares, permits, vehicles, and dispatch records.

### Commuter
- Browse available transportation routes.
- View regular, student, and senior citizen fares.
- Check fare discounts and savings.
- Submit transportation concerns with optional photo attachments.
- Track submitted reports and their status.
- View and update personal profile information.

### Dispatcher
- Monitor passenger and vehicle queue records.
- Record passenger and unit counts.
- Create dispatch assignments.
- Assign available vehicles and drivers.
- Monitor dispatch operations and statuses.

### TODA
- View transportation permit records.
- Monitor permit status and expiration dates.
- Access relevant transportation records.

### Driver
- View assigned dispatches.
- Check assigned routes, vehicles, and passenger information.
- Update dispatch status.
- View completed dispatches.

---

## 2. Technologies Used

**Frontend**
- React
- Vite
- Tailwind CSS
- Lucide React
- Recharts

**Backend**
- Node.js
- Express.js
- Sequelize ORM
- MySQL
- Express Session
- Multer
- bcryptjs

---

## 3. Project Structure

```text
BaoTrack/
│
├── client/                 # Frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── server/                 # Backend application
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── validators/
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 4. Requirements

Before installing BaoTrack, make sure the following software is installed:

- Node.js and npm
- MySQL Server
- Git
- A code editor such as Visual Studio Code

---

## 5. Installation and Setup

### Step 1: Clone the Repository

Clone the BaoTrack repository from GitHub:

```bash
git clone https://github.com/argie032zz-ai/BaoTrack.git
```

Navigate to the project directory:

```bash
cd BaoTrack
```

### Step 2: Install Backend Dependencies

Open a terminal and navigate to the server folder:

```bash
cd server
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `server` directory.

Add the required configuration values based on the backend environment settings, including:

- Database connection settings
- Administrator account credentials
- Session secret
- Server port
- Cloudinary credentials
- Email and notification service credentials, if enabled

Keep your actual environment variables private. Never upload your `.env` file to GitHub.

### Step 4: Configure the Database

Open MySQL and create the BaoTrack database:

```sql
CREATE DATABASE baotrack;
```

Configure the backend database connection to use the correct MySQL host, port, username, password, and database name.

Ensure the required database tables are created using the project's Sequelize setup or database migration process.

### Step 5: Start the Backend Server

From the `server` directory, run:

```bash
npm run dev
```

The Express backend should start and connect to the MySQL database.

### Step 6: Install Frontend Dependencies

Open another terminal and navigate to the client folder:

```bash
cd client
npm install
```

### Step 7: Start the Frontend Application

Run:

```bash
npm run dev
```

Vite will provide a local development URL. Open that URL in your browser to access BaoTrack.

---

## 6. How to Use the System

### Logging In
1. Open the BaoTrack application.
2. Enter your registered email and password.
3. Click the login button.
4. The system will redirect you to the dashboard corresponding to your assigned role.

### Administrator Usage
1. Log in using an administrator account.
2. Access the dashboard to view system statistics.
3. Open User Management to manage registered accounts.
4. Manage disputes and review commuter concerns.
5. Monitor transportation records and system operations.

### Commuter Usage
1. Register or log in using a commuter account.
2. Browse available transportation routes.
3. Check the fare information for your selected route.
4. Submit transportation concerns when necessary.
5. Track submitted reports through My Reports.
6. Update personal information through My Profile.

### Dispatcher Usage
1. Log in using a dispatcher account.
2. Monitor passenger and vehicle queues.
3. Record queue information.
4. Create dispatch assignments.
5. Assign available vehicles and drivers.
6. Monitor dispatch progress.

### TODA Usage
1. Log in using a TODA account.
2. Access the TODA dashboard.
3. Review permit records.
4. Monitor active, expired, and pending permits.

### Driver Usage
1. Log in using a driver account.
2. View assigned dispatches.
3. Review route and passenger details.
4. Update dispatch status as the trip progresses.
5. Review completed dispatches.

---

## 7. Database Information

BaoTrack uses MySQL as its relational database and Sequelize ORM for database operations.

The database contains records for:

- Users
- Terminals
- Routes
- Fares
- Vehicles
- Permits
- Queue Logs
- Disputes
- Dispatches
- Password Reset OTPs

The database stores account information, transportation records, dispatch history, and commuter reports.

---

## 8. Security and Access Control

BaoTrack implements the following security measures:

- Session-based user authentication.
- Role-based access control.
- Password hashing.
- Request validation.
- Protected API routes.
- Account activation and deactivation.
- Restrictions on permanently deleting active accounts.
- Protection of accounts associated with existing dispatch and dispute records.

---

## 9. Deployment

BaoTrack is intended for deployment using:

- **GitHub** – Source code repository.
- **Railway** – Application hosting and MySQL database hosting.
- **Cloudinary** – Cloud storage for dispute photo attachments.

Production deployment requires proper environment configuration, database migration or import, session security settings, and persistent storage for uploaded files.

---

## 10. Project Information

| Description | Details |
|---|---|
| Project Name | BaoTrack |
| Developed By | OusioThera |
| Project Type | Web-Based Public Transportation Management System |
| Frontend | React + Vite |
| Backend | Node.js + Express.js |
| Database | MySQL |
| ORM | Sequelize |
| User Roles | Admin, Commuter, Dispatcher, TODA, Driver |

---

**BaoTrack – Making public transportation management more organized and accessible.**

*An OusioThera project.*