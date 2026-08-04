// Configuration
const CONFIG = {
  API_BASE_URL: 'http://127.0.0.1:5000'
};

// Initialize app only once
let assetManager = null;
let initialized = false;

async function loadDefaultAssetDetails() {
  if (assetManager.allAssets.length > 0) {
    await assetManager.selectAsset(assetManager.allAssets[0].asset_id);
  }
}

function initializeApp() {
  if (initialized) return;
  initialized = true;

  const assetService = new AssetService(CONFIG.API_BASE_URL);
  assetManager = new AssetManager(assetService);

  // Tab switching
  document.getElementById('assetTab').addEventListener('click', () => {
    updateTabUI('assetTab');
    assetManager.setTab('asset');
  });

  document.getElementById('favouritesTab').addEventListener('click', () => {
    updateTabUI('favouritesTab');
    assetManager.setTab('favourites');
  });

  // Search functionality
  document.getElementById('assetSearch').addEventListener('input', (e) => {
    assetManager.setSearchQuery(e.target.value);
  });

  // Asset list click handler
  document.getElementById('assetList').addEventListener('click', (e) => {
    const favoriteBtn = e.target.closest('.favorite-btn');
    if (favoriteBtn) {
      e.stopPropagation();
      const assetId = favoriteBtn.dataset.assetId;
      assetManager.toggleFavourite(assetId);
      return;
    }

    const div = e.target.closest('div[data-asset-id]');
    if (!div) return;
    const assetId = div.dataset.assetId;
    assetManager.selectAsset(assetId);
  });

  // Timeframe selection
  document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tf-btn').forEach(b => {
        b.classList.remove('bg-secondary', 'text-white');
        b.classList.add('bg-white', 'text-secondary');
      });
      btn.classList.add('bg-secondary', 'text-white');
      btn.classList.remove('bg-white', 'text-secondary');
      console.log('Timeframe selected:', btn.dataset.range);
    });
  });

  // Portfolio selector
  document.getElementById('orderPortfolio').addEventListener('change', (e) => {
    console.log('Order portfolio changed:', e.target.value);
  });

  // Quantity and total calculation
  const quantityInput = document.getElementById('quantity');
  const orderTotal = document.getElementById('orderTotal');
  quantityInput.addEventListener('input', () => {
    const assetPricePerUnit = 123.78;
    const qty = parseFloat(quantityInput.value) || 0;
    orderTotal.textContent = '$ ' + (qty * assetPricePerUnit).toFixed(2);
  });

  // Confirm order
  document.getElementById('confirmOrder').addEventListener('click', () => {
    console.log('Confirm order clicked');
  });

  // Asset Chart with dummy data
  const assetCtx = document.getElementById('assetChart').getContext('2d');
  new Chart(assetCtx, {
    type: 'line',
    data: {
      labels: ['9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm', '4pm'],
      datasets: [{
        label: 'AAPL Price',
        data: [115.23, 116.50, 115.87, 118.32, 121.45, 120.98, 123.45, 123.78],
        borderColor: '#D76E25',
        backgroundColor: 'rgba(215, 110, 37, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#D76E25',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: { color: '#9D5826' },
          grid: { color: 'rgba(157, 88, 38, 0.1)' }
        },
        x: {
          ticks: { color: '#9D5826' },
          grid: { color: 'rgba(157, 88, 38, 0.1)' }
        }
      }
    }
  });

  // Load assets and then load first asset details
  assetManager.initialize().then(() => {
    loadDefaultAssetDetails();
  });
}

function updateTabUI(activeTabId) {
  const tabs = [document.getElementById('assetTab'), document.getElementById('favouritesTab')];
  tabs.forEach(tab => {
    tab.classList.remove('bg-secondary', 'text-white');
    tab.classList.add('bg-white', 'text-secondary');
  });
  document.getElementById(activeTabId).classList.add('bg-secondary', 'text-white');
  document.getElementById(activeTabId).classList.remove('bg-white', 'text-secondary');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
