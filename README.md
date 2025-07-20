# Pasaydan Seva Prakalp NGO Website

This is a full-featured website for the Pasaydan Seva Prakalp (PSP) NGO, designed to showcase the organization's mission, projects, events, and facilitate community engagement through donations and volunteer signups.

## Features

- **Responsive Website**: Built with Bootstrap for mobile and desktop compatibility.
- **Modern UI**: Uses Google Fonts, Font Awesome icons, and custom CSS for a clean, modern look.
- **Dynamic Forms**: Contact and Volunteer forms send data to a Node.js/Express backend and store it in MongoDB.
- **Photo & Video Gallery**: Showcases the NGO's activities and events.
- **Donation Page**: Provides bank details, QR code, and Razorpay integration for online donations.
- **COVID-19 Awareness**: Dedicated section for pandemic relief efforts.
- **Project & Event Highlights**: Details on ongoing and past projects/events.
- **Social Media Integration**: Links to Instagram, Facebook, and WhatsApp.
- **Privacy Policy**: Transparent data handling and privacy information.

## How It Works

- **Frontend**: HTML, CSS, Bootstrap, and JavaScript for interactive and responsive pages.
- **Backend**: Node.js with Express handles form submissions and API endpoints.
- **Database**: MongoDB stores contact and volunteer form submissions.
- **Deployment**: Can be run locally or deployed to a server. Environment variables (like `MONGO_URI`) are used for configuration.

## Getting Started

1. **Clone the repository** and install dependencies:
   ```bash
   npm install
   ```
2. **Set up MongoDB** and create a `.env` file with your `MONGO_URI`.
3. **Start the server:**
   ```bash
   npm start
   ```
4. **Open the website** in your browser at `http://localhost:3000` (or the port you set).

## Folder Structure
- `index.html` - Home page
- `aboutus.html` - About the NGO
- `volunteers.html` - Volunteer showcase
- `volunteersForm.html` - Volunteer signup form
- `contactus.html` - Contact form and map
- `donation.html` - Donation options
- `photos.html`, `videos.html` - Gallery
- `projects.html`, `events.html`, `corona.html` - Project/event details
- `models/` - Mongoose schemas for MongoDB
- `server.js` - Express backend
- `style.css`, `home.css`, etc. - Stylesheets

## Customization
- Update images in the `images/` folder.
- Edit HTML files for content changes.
- Update backend logic in `server.js` and models as needed.

## License
This project is for educational and non-profit use. Please contact the NGO for commercial or redistribution permissions.
