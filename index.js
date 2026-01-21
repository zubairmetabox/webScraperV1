const { chromium } = require('playwright');

(async () => {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        console.error('Please provide a product name to search as an argument.');
        process.exit(1);
    }
    const query = args[0];

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        // 1. Go to website
        await page.goto('https://www.nairaa.mu');

        // 2. Open search input
        const toggleSelector = 'div.elementor-search-form__toggle';

        // Sometimes the search bar might be already visible or part of a different layout on mobile, 
        // but based on research, we need to click the toggle.
        // We'll wait for it to be attached.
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
        // We wait for the load to happen. A good indicator is the body content changing or specific results.
        // We can wait for the 'body' to be loaded, but specifically we want to know if results appeared or "No products found".
        // The title selector we found: .nac-search-title h4.elementor-heading-title a
        // OR standard woocommerce: .woocommerce-loop-product__title

        // Let's rely on network idle or a specific timeout if no results found, 
        // but better to wait for a known container.
        // Research showed result titles might be h4.elementor-heading-title a inside .nac-search-title

        // We'll wait a bit for navigation/network
        await page.waitForLoadState('networkidle');

        // 6. Extract results
        // Use the strict selector identified during research
        const strictTitles = await page.$$eval('.nac-search-title h4.elementor-heading-title a', elements => elements.map(el => el.innerText.trim()));

        if (strictTitles.length === 0) {
            console.log('No Search Results Found');
        } else {
            console.log('Search Results:');
            strictTitles.forEach(title => console.log(`- ${title}`));
        }

    } catch (error) {
        console.error('An error occurred:', error);
    } finally {
        await browser.close();
    }
})();
