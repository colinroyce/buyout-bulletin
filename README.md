# The Buyout Bulletin

**Making private equity, public.**

The Buyout Bulletin is a PE acquisition activity tracker proof-of-concept that scrapes press releases from Blackstone's website as a starting point. It uses AI to extract deal information, geocodes company headquarters, and plots them on an interactive map of the United States.

## Features

- 🗺️ Interactive D3.js map of the continental United States
- 📍 Clickable markers showing PE deal locations based on target company headquarters
- 🤖 Automated press release scraping and AI-powered data extraction
- 🔗 Direct links to source press releases

## Live Demo

Hover over red markers to see company names. Click markers to view the full press release.

## Project Structure
buyout-bulletin/
├── index.html              # Main website
├── style.css               # Styling
├── script.js               # Map visualization code
├── deals.json              # Generated deal data
├── blackstone-scraper/     # Data collection scripts
│   ├── scraper.js          # Main scraper
│   ├── package.json        # Node dependencies
│   └── .env.example        # API key template
└── README.md

## Running Locally

### View the Website

1. **Navigate to the project folder** in Terminal:
```bash
   cd path/to/buyout-bulletin

Start a local server:

bash   python3 -m http.server 8000

Open your browser to:

   http://localhost:8000

To stop the server, press Ctrl + C in Terminal


Note: You cannot simply open index.html directly in your browser due to CORS restrictions when loading deals.json. You must use a local server.

Updating Deal Data
The scraper automatically fetches recent Blackstone press releases, extracts deal information using AI, and geocodes company locations.
Prerequisites

Node.js installed
Google Gemini API key (Get one here)
Google Geocoding API key (Enable here)

Setup

Navigate to the scraper folder:

bash   cd blackstone-scraper

Install dependencies:

bash   npm install

Create a .env file based on .env.example:

bash   cp .env.example .env

Add your API keys to .env:

   GEMINI_API_KEY=your_actual_gemini_key
   GOOGLE_GEOCODING_API_KEY=your_actual_geocoding_key
Running the Scraper
bashnode scraper.js
This will:

Scrape recent press releases from Blackstone's website
Use Google Gemini AI to extract company names and headquarters locations
Geocode locations to latitude/longitude coordinates
Generate an updated deals.json file in the parent directory

The script processes the 10 most recent press releases and typically finds 3-5 actual deals (many press releases are earnings reports or announcements without acquisition targets).
How It Works
The Map (D3.js)

Uses D3.js with the Albers USA projection for optimal US map rendering
Loads US state boundaries from TopoJSON data
Plots deal markers using lat/long coordinates from deals.json
Interactive hover effects show company names
Click handlers open press releases in new tabs

The Scraper (Node.js + AI)

Scraping: Fetches HTML from Blackstone's press release page using Axios and Cheerio
AI Extraction: Sends press release text to Google Gemini 2.0 Flash to extract:

Target company name
Headquarters location (city, state)


Geocoding: Converts "City, State" to precise lat/long coordinates via Google Maps API
Data Generation: Outputs structured JSON with all deal metadata

Technologies Used

Frontend: HTML, CSS, JavaScript, D3.js, TopoJSON
Scraper: Node.js, Axios, Cheerio, Google Generative AI SDK
APIs: Google Gemini 2.0, Google Geocoding API

Future Enhancements

 Support multiple PE firms beyond Blackstone
 Add date filtering and timeline views
 Deal size visualization (marker size based on transaction value)
 Industry sector categorization
 Historical deal database
 Automated daily updates

Security Note
⚠️ Never commit your .env file to Git! Your API keys should remain private. The .gitignore file is configured to exclude sensitive files.
License
© 2025 The Buyout Bulletin. All rights reserved.
Contact
For questions or suggestions, feel free to open an issue or email: colin.grushkin@gmail.com