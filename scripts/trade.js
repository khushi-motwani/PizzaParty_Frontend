// Configuration
const CONFIG = {
  API_BASE_URL: 'http://127.0.0.1:5000'
};

// Initialize app only once
let assetManager = null;
let initialized = false;
let assetChart = null;
let currentAssetId = null;
let currentTimeframe = '1W';

function getDateRange(timeframe) {
  const today = new Date();
  const start = new Date();

  switch (timeframe) {
    case '1D':
      start.setDate(today.getDate() - 1);
      break;
    case '1W':
      start.setDate(today.getDate() - 7);
      break;
    case '1M':
      start.setMonth(today.getMonth() - 1);
      break;
    case '1Y':
      start.setFullYear(today.getFullYear() - 1);
      break;
  }

  return {
    start: start.toISOString().split('T')[0],
    end: today.toISOString().split('T')[0]
  };
}

async function updateChart(assetId, timeframe) {
  try {
    const dateRange = getDateRange(timeframe);
    const history = await assetManager.assetService.fetchHistory(assetId, dateRange.start, dateRange.end);

    if (history.bars && history.bars.length > 0) {
      const labels = history.bars.map(bar => bar.date);
      const closes = history.bars.map(bar => bar.close);

      assetChart.data.labels = labels;
      assetChart.data.datasets[0].label = `${assetId} Price`;
      assetChart.data.datasets[0].data = closes;
      assetChart.update();
    }
  } catch (error) {
    console.error('Failed to update chart:', error);
  }
}

async function loadDefaultAssetDetails() {
  if (assetManager.allAssets.length > 0) {
    const defaultAssetId = assetManager.allAssets[0].asset_id;
    currentAssetId = defaultAssetId;
    await assetManager.selectAsset(defaultAssetId);
    await updateChart(defaultAssetId, currentTimeframe);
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
  document.getElementById('assetList').addEventListener('click', async (e) => {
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
    currentAssetId = assetId;
    await assetManager.selectAsset(assetId);
    await updateChart(assetId, currentTimeframe);
  });

  // Timeframe selection
  document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      document.querySelectorAll('.tf-btn').forEach(b => {
        b.classList.remove('bg-secondary', 'text-white');
        b.classList.add('bg-white', 'text-secondary');
      });
      btn.classList.add('bg-secondary', 'text-white');
      btn.classList.remove('bg-white', 'text-secondary');
      currentTimeframe = btn.dataset.range;
      if (currentAssetId) {
        await updateChart(currentAssetId, currentTimeframe);
      }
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

  // Asset Chart
  const assetCtx = document.getElementById('assetChart').getContext('2d');
  assetChart = new Chart(assetCtx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Asset Price',
        data: [],
        borderColor: '#D76E25',
        backgroundColor: 'rgba(215, 110, 37, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#D76E25',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 3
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
