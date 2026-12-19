# Pasaydan Seva Prakalp - NGO Website
 
A full-stack website for **Pasaydan Seva Prakalp**, an NGO in Beed, Maharashtra that cares for orphaned and underprivileged children. Visitors can learn about the work, apply to volunteer, send a message, and see donation details. Staff manage submissions from a password-protected admin page.
 
## Features
 
**Public site**
- 11 responsive pages: home, about us, projects, events, photos, videos, Corona relief, volunteers, contact, donation and privacy policy
- Volunteer application form and contact form, saved to MySQL
- Client-side and server-side validation with clear success and error messages
- Donation page with bank details (sample values, for demonstration only)
 
**Admin dashboard** (`/admin.html`)
- Secure login using a JWT stored in an httpOnly cookie
- Volunteers and Messages tabs, newest first
- Search across all columns, "Hide handled" filter, CSV export
- Mark entries as handled or pending, and delete entries with a confirmation prompt
 
## Tech stack
 
| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Bootstrap 3, JavaScript (ES6) |
| Backend | Node.js, Express 5 |
| Database | MySQL 8 (`mysql2`) |
| Security | bcryptjs, jsonwebtoken, cookie-parser, express-rate-limit, cors |
| Config | dotenv |
 
## Project structure
 
```
NGO Website/
|-- models/
|   |-- server.js        Express app: routes, validation, admin auth
|   `-- db.js            MySQL connection pool
|-- public/              Static site served by Express
|   |-- *.html           Site pages and admin.html
|   |-- css/             style.css, enhancements.css
|   `-- js/              enhancements.js
|-- .env                 Local settings (not committed)
|-- package.json
`-- README.md
```
 
## Getting started
 
### Prerequisites
- Node.js 18 or later
- MySQL 8 or later
 
### 1. Install
```bash
git clone <your-repo-url>
cd "NGO Website"
npm install
```
 
### 2. Create the database
Run this in MySQL Workbench or the `mysql` client:
 
```sql
CREATE DATABASE IF NOT EXISTS psp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE psp;
 
CREATE TABLE IF NOT EXISTS volunteers (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(80)  NOT NULL,
  email      VARCHAR(120) NOT NULL,
  number     VARCHAR(15)  NOT NULL,
  address    VARCHAR(200) NOT NULL,
  about      TEXT         NOT NULL,
  skills     VARCHAR(255) NOT NULL,
  message    TEXT         NOT NULL,
  handled    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_email (email)
);
 
CREATE TABLE IF NOT EXISTS contacts (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(60)  NOT NULL,
  last_name  VARCHAR(60)  NOT NULL,
  email      VARCHAR(120) NOT NULL,
  number     VARCHAR(15)  NOT NULL,
  message    TEXT         NOT NULL,
  handled    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_email (email)
);
```
 
### 3. Configure the environment
Create a `.env` file in the project root:
 
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=psp
ADMIN_USER=admin
ADMIN_PASSWORD_HASH='paste_bcrypt_hash_here'
JWT_SECRET=paste_random_secret_here
```
 
Generate the admin password hash and the secret:
 
```bash
node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 10))" "YourAdminPassword"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
 
Keep the single quotes around the hash, because it contains `$` characters. Log in with the plain password, never the hash.
 
### 4. Run
```bash
npm start
```
 
Open `http://localhost:3000` for the site and `http://localhost:3000/admin.html` for the admin page.
 
## API
 
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/volunteer` | Public | Submit a volunteer application |
| POST | `/api/contact` | Public | Send a contact message |
| POST | `/api/admin/login` | Public | Log in, sets the auth cookie |
| POST | `/api/admin/logout` | Public | Clear the auth cookie |
| GET | `/api/admin/me` | Admin | Check the login status |
| GET | `/api/admin/volunteers` | Admin | List volunteer applications |
| GET | `/api/admin/contacts` | Admin | List contact messages |
| PATCH | `/api/admin/:table/:id` | Admin | Mark an entry handled or pending |
| DELETE | `/api/admin/:table/:id` | Admin | Delete an entry |
 
## Security
 
- **SQL injection:** every query uses parameterized placeholders, and the table name for admin actions comes from a fixed allow-list
- **Authentication:** bcrypt-hashed admin password, JWT in an httpOnly, SameSite=Strict cookie that expires after 8 hours
- **Abuse protection:** rate limits on the forms and on admin login, plus a 20 KB request body limit
- **Validation:** all form rules are enforced again on the server, so direct requests can't save incomplete data
- **XSS:** the admin page writes submitted text with `textContent`, so it can never run as HTML
- **CSV export:** cells starting with `=`, `+`, `-` or `@` are escaped to stop spreadsheet formula injection
- **Secrets:** stored in `.env`, which is excluded from git
 
## Notes
 
- The donation page shows **sample bank details for demonstration only**. No payment gateway is integrated.
- `allowPublicKeyRetrieval: true` in `models/db.js` is for local development. Use TLS (`ssl` option) with a hosted MySQL server.

## Website Screenshots

### 1. Home Page
![Home Page](screenshots/Home_Page.png)

### 2. About Us
![About Us](screenshots/About_Us.png)

### 3. What We Do
![What We Do](screenshots/What_We_Do.png)

### 4. Our Events
![Our Events](screenshots/Our_Events.png)

### 5. Our Volunteers
![Our Volunteers](screenshots/Our_Volunteers.png)

### 6. Photo Gallery
![Photo Gallery](screenshots/Photo_Gallery.png)

### 7. Video Gallery
![Video Gallery](screenshots/Video_Gallery.png)

### 8. Donation Page
![Donation Page](screenshots/Donation_Page.png)

### 9. Volunteer Application Form
![Volunteer Application Form](screenshots/Volunteer_Application_Form.png)


 
## Author
 
Sandesh Parab