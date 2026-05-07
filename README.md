# ◈ Eventology — College Club Event Management Platform

A beginner-friendly, full-stack web app for managing college club events.

---

## 📁 Project Structure

```
eventology/
│
├── frontend/                   ← All HTML, CSS, JavaScript files
│   ├── index.html              ← Home page (student view — event listing)
│   ├── event-detail.html       ← Event details + registration form
│   ├── admin-login.html        ← Admin login page
│   ├── admin-dashboard.html    ← Admin panel (add/edit/delete events)
│   │
│   ├── css/
│   │   └── style.css           ← All styles in one file
│   │
│   └── js/
│       ├── api.js              ← Central API helper (used by all pages)
│       ├── home.js             ← Home page logic
│       ├── event-detail.js     ← Event detail + registration logic
│       ├── admin-login.js      ← Login logic
│       └── admin-dashboard.js  ← Dashboard CRUD logic
│
├── backend/
│   ├── server.js               ← Node.js + Express API server
│   └── package.json            ← Node.js dependencies list
│
└── database/
    └── setup.sql               ← MySQL database + table creation + sample data
```

---

## 🖥️ Tech Stack Explanation

### Why Node.js + Express? (vs Python Flask)

| | **Node.js + Express** | **Python + Flask** |
|---|---|---|
| Language | JavaScript (same as frontend!) | Python |
| Beginner-friendly | ✅ Yes | ✅ Yes |
| Speed | Very fast | Fast |
| Best for | APIs, real-time apps | Data science, ML |
| Install | npm | pip |

**We chose Node.js** because you're already writing JavaScript for the frontend — so you only need to learn ONE language!

---

## ⚙️ Prerequisites (Things to Install First)

Before starting, make sure these are installed on your computer:

### 1. Node.js
- Download from: https://nodejs.org (choose "LTS" version)
- To verify: open Terminal/Command Prompt and type:
  ```bash
  node --version
  # Should show: v18.x.x or higher
  ```

### 2. MySQL
- Download from: https://dev.mysql.com/downloads/mysql/
- Or install MySQL Workbench (has a GUI): https://dev.mysql.com/downloads/workbench/
- Remember your MySQL **root password** — you'll need it!

---

## 🚀 Step-by-Step Setup Guide

### STEP 1: Set Up the Database

1. Open **MySQL Workbench** or your MySQL terminal
2. Open the file `database/setup.sql`
3. Copy ALL the contents and paste into MySQL
4. Click **Execute** (or press Ctrl+Enter)
5. You should see: `Database setup complete! ✅`

If using the terminal:
```bash
# Login to MySQL
mysql -u root -p
# Enter your password

# Then run the SQL file
source /path/to/eventology/database/setup.sql
```

---

### STEP 2: Configure Database Password in Backend

1. Open `backend/server.js` in a text editor (like VS Code)
2. Find this section around line 30:

```javascript
const db = mysql.createConnection({
  host:     'localhost',
  user:     'root',          // ← Your MySQL username
  password: 'yourpassword',  // ← Change this to YOUR MySQL password!
  database: 'eventology'
});
```

3. Replace `'yourpassword'` with your actual MySQL password
4. Save the file

---

### STEP 3: Install Backend Dependencies

1. Open Terminal (Mac/Linux) or Command Prompt (Windows)
2. Navigate to the backend folder:
```bash
cd path/to/eventology/backend
```

3. Install the required packages:
```bash
npm install
```

This installs:
- **express** — the web server framework
- **mysql2** — connects Node.js to MySQL
- **cors** — allows the frontend to talk to the backend
- **nodemon** — auto-restarts server when you make changes (dev only)

---

### STEP 4: Start the Backend Server

```bash
# From inside the backend/ folder:
node server.js
```

You should see:
```
✅ Connected to MySQL database
🚀 Eventology server running at http://localhost:3000
```

**Keep this terminal window open!** The server must keep running.

To test it, open your browser and go to:
```
http://localhost:3000
```
You should see: `{"message":"Eventology API is running 🎉"}`

---

### STEP 5: Open the Frontend

**Option A — Simple (open file directly):**
1. Go to the `frontend/` folder
2. Double-click `index.html`
3. It opens in your browser!

**Option B — Better (use Live Server in VS Code):**
1. Install VS Code: https://code.visualstudio.com
2. Install the "Live Server" extension
3. Right-click `index.html` → "Open with Live Server"
4. This auto-refreshes when you make changes

---

## 🌐 REST API Endpoints

These are the URLs your backend exposes. The frontend calls these automatically.

| Method | URL | What it does |
|--------|-----|--------------|
| GET | /events | Get all events |
| GET | /events/:id | Get one event by ID |
| POST | /events | Create new event |
| PUT | /events/:id | Update an event |
| DELETE | /events/:id | Delete an event |
| POST | /register | Register for an event |
| GET | /registrations/count | Count total registrations |
| POST | /admin/login | Admin login |

### Example API Response

**GET /events** returns:
```json
[
  {
    "id": 1,
    "title": "Techfest 2025",
    "description": "Join us for...",
    "date": "2025-09-15",
    "time": "09:00:00",
    "venue": "Main Auditorium",
    "image_url": "https://...",
    "created_at": "2025-01-01T00:00:00.000Z"
  }
]
```

---

## 🔐 Admin Login

Default credentials:
- **Username:** `admin`
- **Password:** `admin123`

To change these, edit `backend/server.js` around line 140:
```javascript
const ADMIN_USERNAME = 'admin';    // ← Change this
const ADMIN_PASSWORD = 'admin123'; // ← Change this
```

---

## 🗄️ Database Design Explained

### events table
```
id          → Auto-generated unique number (1, 2, 3...)
title       → Event name (max 255 characters)
description → Full event details (unlimited text)
date        → Date in YYYY-MM-DD format (e.g. 2025-09-15)
time        → Time in HH:MM:SS format (e.g. 09:00:00)
venue       → Location string
image_url   → Optional link to an image
created_at  → Automatically set when event is created
```

### registrations table
```
id            → Auto-generated unique number
event_id      → Links to events.id (which event?)
name          → Student's full name
email         → Student's email
phone         → 10-digit phone number
registered_at → Automatically set when registered
```

The `FOREIGN KEY` means: if you delete an event, all its registrations are automatically deleted too.

---

## 🎨 Features Summary

### Student Panel (index.html)
- ✅ View all events in a card grid layout
- ✅ Search events by title, venue, or description
- ✅ Filter events by date
- ✅ Click a card to see full event details
- ✅ Register with name, email, phone
- ✅ Form validation with helpful error messages
- ✅ Success confirmation after registration

### Admin Panel (admin-dashboard.html)
- ✅ Secure login page
- ✅ Dashboard with stats (total events, registrations, upcoming)
- ✅ Add new events with all fields
- ✅ Edit existing events (form pre-fills with current data)
- ✅ Delete events (with confirmation modal)
- ✅ View all events in a list

### UI/UX
- ✅ Dark, editorial theme
- ✅ Hover animations on cards
- ✅ Page load animations (staggered fade-up)
- ✅ Skeleton loading state
- ✅ Mobile responsive (works on phones!)
- ✅ Empty states with helpful messages

---

## 🐛 Troubleshooting

**"Failed to connect to MySQL"**
→ Check your password in `server.js`
→ Make sure MySQL service is running

**"Failed to load events" on frontend**
→ Make sure `node server.js` is running
→ Check that the port is 3000

**Events not showing after adding**
→ Refresh the page
→ Check the browser console (F12) for errors

**CORS error in browser console**
→ The `cors` package should handle this
→ Make sure you ran `npm install`

---

## 🚀 Next Steps to Improve

Once you're comfortable, try these upgrades:
1. Add **JWT authentication** for more secure admin login
2. Add **image upload** (using Multer) instead of image URLs
3. Add **pagination** for large numbers of events
4. Deploy to a real server (try **Railway** or **Render** — both free!)
5. Add email confirmation using **Nodemailer**
