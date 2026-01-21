const { chromium } = require('playwright');

async function scrape(query) {
    const browser = await chromium.launch({ headless: true });
    // const context = await browser.newContext();
    const page = await browser.newPage();
    const results = [];

    try {
        // 1. Go to website
        await page.goto('https://www.nairaa.mu');

        // 2. Open search input
        const toggleSelector = 'div.elementor-search-form__toggle';

        if (await page.isVisible(toggleSelector)) {
            await page.click(toggleSelector);
        }

        // 3. Type search query
        const inputSelector = 'input.elementor-search-form__input';
        await page.waitForSelector(inputSelector, { state: 'visible' });
        await page.fill(inputSelector, query);

        // 4. Submit search
        await page.press(inputSelector, 'Enter');

        // 5. Wait for results
        await page.waitForLoadState('networkidle');

        // 6. Extract results
        // Use the strict selector identified during research
        const strictTitles = await page.$$eval('.nac-search-title h4.elementor-heading-title a', elements => elements.map(el => el.innerText.trim()));

        if (strictTitles.length > 0) {
            results.push(...strictTitles);
        }

    } catch (error) {
        console.error('An error occurred:', error);
        throw error;
    } finally {
        await browser.close();
    }
    return results;
}

// CLI support
if (require.main === module) {
    (async () => {
        const args = process.argv.slice(2);
        if (args.length === 0) {
            console.error('Please provide a product name to search as an argument.');
            process.exit(1);
        }
        const query = args[0];
        try {
            const results = await scrape(query);
            if (results.length === 0) {
                console.log('No Search Results Found');
            } else {
                console.log('Search Results:');
                results.forEach(title => console.log(`- ${title}`));
            }
        } catch (err) {
            console.error(err);
        }
    })();
}

module.exports = { scrape };
