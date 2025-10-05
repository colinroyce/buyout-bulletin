require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

// Initialize APIs
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const GEOCODING_API_KEY = process.env.GOOGLE_GEOCODING_API_KEY;

// Function to scrape press release URLs from main page
async function getPressReleaseUrls() {
    try {
        console.log('Fetching press releases from Blackstone...');
        const response = await axios.get('https://www.blackstone.com/news/press/');
        const $ = cheerio.load(response.data);
        
        // This selector might need adjustment based on actual HTML structure
        const urls = [];
        $('a[href*="/news/press/"]').each((i, elem) => {
            const href = $(elem).attr('href');
            if (href && href !== '/news/press/' && !urls.includes(href)) {
                const fullUrl = href.startsWith('http') ? href : `https://www.blackstone.com${href}`;
                urls.push(fullUrl);
            }
        });
        
        console.log(`Found ${urls.length} press release URLs`);
        return urls.slice(0, 10); // Limit to first 10 for testing
    } catch (error) {
        console.error('Error fetching press releases:', error.message);
        return [];
    }
}

// Function to fetch press release content
async function fetchPressRelease(url) {
    try {
        const response = await axios.get(url);
        const $ = cheerio.load(response.data);
        
        // Extract main content - might need adjustment
        const title = $('h1').first().text().trim();
        const content = $('article').text().trim() || $('main').text().trim() || $('body').text().trim();
        
        return { title, content: content.substring(0, 3000) }; // Limit content length
    } catch (error) {
        console.error(`Error fetching ${url}:`, error.message);
        return null;
    }
}

// Function to extract company info using Gemini
async function extractCompanyInfo(title, content, url) {
    try {
        const prompt = `Analyze this Blackstone press release and extract:
1. The name of the acquisition target company or investment portfolio company (not Blackstone itself)
2. The headquarters location (city and state) of that company

Press Release Title: ${title}

Press Release Content: ${content}

Respond in this exact JSON format:
{
  "company": "Company Name",
  "location": "City, State"
}

If you cannot determine the company or location, use null for that field.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Try to parse JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const data = JSON.parse(jsonMatch[0]);
            data.url = url;
            return data;
        }
        
        return null;
    } catch (error) {
        console.error('Error with Gemini API:', error.message);
        return null;
    }
}

// Function to geocode location
async function geocodeLocation(location) {
    try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
            params: {
                address: location,
                key: GEOCODING_API_KEY
            }
        });
        
        if (response.data.results && response.data.results.length > 0) {
            const { lat, lng } = response.data.results[0].geometry.location;
            return { lat, lng };
        }
        
        return null;
    } catch (error) {
        console.error('Error geocoding:', error.message);
        return null;
    }
}

// Main function
async function main() {
    console.log('Starting Blackstone press release scraper...\n');
    
    // Get press release URLs
    const urls = await getPressReleaseUrls();
    
    if (urls.length === 0) {
        console.log('No press releases found. Exiting.');
        return;
    }
    
    const deals = [];
    
    // Process each press release
    for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        console.log(`\n[${i + 1}/${urls.length}] Processing: ${url}`);
        
        // Fetch content
        const pressRelease = await fetchPressRelease(url);
        if (!pressRelease) continue;
        
        console.log(`Title: ${pressRelease.title}`);
        
        // Extract company info with Gemini
        const companyInfo = await extractCompanyInfo(pressRelease.title, pressRelease.content, url);
        if (!companyInfo || !companyInfo.company || !companyInfo.location) {
            console.log('Could not extract company info, skipping...');
            continue;
        }
        
        console.log(`Company: ${companyInfo.company}`);
        console.log(`Location: ${companyInfo.location}`);
        
        // Geocode location
        const coordinates = await geocodeLocation(companyInfo.location);
        if (!coordinates) {
            console.log('Could not geocode location, skipping...');
            continue;
        }
        
        console.log(`Coordinates: ${coordinates.lat}, ${coordinates.lng}`);
        
        // Add to deals array
        deals.push({
            company: companyInfo.company,
            location: companyInfo.location,
            lat: coordinates.lat,
            lng: coordinates.lng,
            pressReleaseUrl: url,
            title: pressRelease.title
        });
        
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    // Save to JSON file
    fs.writeFileSync('deals.json', JSON.stringify(deals, null, 2));
    console.log(`\n✅ Done! Saved ${deals.length} deals to deals.json`);
}

// Run the script
main();