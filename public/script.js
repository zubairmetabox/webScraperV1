async function performSearch() {
    const input = document.getElementById('searchInput');
    const query = input.value.trim();
    const resultsContainer = document.getElementById('results');
    const loading = document.getElementById('loading');

    if (!query) return;

    // Clear previous results
    resultsContainer.innerHTML = '';
    loading.classList.remove('hidden');

    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        loading.classList.add('hidden');

        if (data.results && data.results.length > 0) {
            data.results.forEach(title => {
                const div = document.createElement('div');
                div.className = 'result-item';
                div.textContent = title;
                resultsContainer.appendChild(div);
            });
        } else {
            const div = document.createElement('div');
            div.className = 'no-results';
            div.textContent = 'No products found.';
            resultsContainer.appendChild(div);
        }
    } catch (error) {
        console.error('Error:', error);
        loading.classList.add('hidden');
        resultsContainer.innerHTML = '<div class="no-results">An error occurred while searching.</div>';
    }
}

// Allow Enter key to search
document.getElementById('searchInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        performSearch();
    }
});
