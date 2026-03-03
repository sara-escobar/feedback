const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const pages = [
    { name: 'home', url: 'https://www.vipmedicalgroup.com/' },
    { name: 'about-us', url: 'https://www.vipmedicalgroup.com/about-us/' },
    { name: 'meet-our-doctors', url: 'https://www.vipmedicalgroup.com/meet-our-doctors/' },
    { name: 'what-to-expect', url: 'https://www.vipmedicalgroup.com/what-to-expect/' },
    { name: 'locations', url: 'https://www.vipmedicalgroup.com/locations/' },
    { name: 'your-visit', url: 'https://www.vipmedicalgroup.com/your-visit/' },
    { name: 'book-appointment', url: 'https://www.vipmedicalgroup.com/book-appointment/' },
];

async function captureScreenshots() {
    const browser = await puppeteer.launch({
        executablePath: '/usr/bin/chromium-browser',
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    const screenshotsDir = path.join(__dirname, 'screenshots');
    if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    const pageData = [];

    for (const pageInfo of pages) {
        console.log(`Capturing: ${pageInfo.name}...`);
        const page = await browser.newPage();
        await page.setViewport({ width: 1440, height: 900 });
        
        try {
            await page.goto(pageInfo.url, { waitUntil: 'networkidle2', timeout: 30000 });
            
            // Get full page height
            const bodyHeight = await page.evaluate(() => document.body.scrollHeight);
            await page.setViewport({ width: 1440, height: bodyHeight });
            
            const filename = `${pageInfo.name}.png`;
            await page.screenshot({ 
                path: path.join(screenshotsDir, filename),
                fullPage: true
            });
            
            pageData.push({
                name: pageInfo.name,
                url: pageInfo.url,
                screenshot: `screenshots/${filename}`,
                capturedAt: new Date().toISOString()
            });
            
            console.log(`  ✓ Captured ${pageInfo.name}`);
        } catch (err) {
            console.error(`  ✗ Error capturing ${pageInfo.name}: ${err.message}`);
        }
        
        await page.close();
    }

    await browser.close();
    
    // Save page data
    fs.writeFileSync(
        path.join(__dirname, 'pages.json'),
        JSON.stringify(pageData, null, 2)
    );
    
    console.log('\nAll screenshots captured!');
    console.log(`Data saved to pages.json`);
}

captureScreenshots().catch(console.error);
