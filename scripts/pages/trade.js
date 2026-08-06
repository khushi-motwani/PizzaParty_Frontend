import * as assetApi from '../api/assets.js';
import * as transactionApi from '../api/transactions.js';
import * as portfolioApi from '../api/portfolios.js';
import * as assetRender from '../render/assets.js';

let allAssets = [];
let favouriteAssets = [];
let selectedAsset = null;
let currentTab = 'asset';
let searchQuery = '';
let assetChart = null;
let currentAssetId = null;
let currentTimeframe = '1W';
let currentAssetPrice = 0;

function showOrderMessage(message, type) {
  const messageEl = document.getElementById('orderMessage');
  const messageText = document.getElementById('orderMessageText');
  const closeBtn = document.getElementById('orderMessageClose');
  const confirmBtn = document.getElementById('confirmOrder');
  messageText.textContent = message;
  messageEl.classList.remove('hidden', 'bg-success', 'text-white', 'bg-accent');
  confirmBtn.classList.add('hidden');

  if (type === 'success') {
    messageEl.classList.add('bg-success', 'text-white');
    closeBtn.style.color = '#FFFFFF';
  } else if (type === 'error') {
    messageEl.classList.add('bg-accent', 'text-white');
    closeBtn.style.color = '#FFFFFF';
  }

  closeBtn.onclick = hideOrderMessage;
  messageEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideOrderMessage() {
  const messageEl = document.getElementById('orderMessage');
  const confirmBtn = document.getElementById('confirmOrder');
  messageEl.classList.add('hidden');
  confirmBtn.classList.remove('hidden');
}

function filterAssets(assets, query) {
  if (!query.trim()) return assets;
  const lowerQuery = query.toLowerCase();
  return assets.filter(asset =>
    asset.asset_name.toLowerCase().includes(lowerQuery) ||
    asset.asset_id.toLowerCase().includes(lowerQuery)
  );
}

function getDisplayAssets() {
  const assets = currentTab === 'asset' ? allAssets : favouriteAssets;
  return filterAssets(assets, searchQuery);
}

async function loadAssets() {
  allAssets = await assetApi.fetchAllAssets();
  favouriteAssets = await assetApi.fetchFavouriteAssets();
}

async function loadPortfolios() {
  try {
    const portfolios = await portfolioApi.getPortfolios();
    const portfolioSelect = document.getElementById('orderPortfolio');
    portfolioSelect.innerHTML = '';
    portfolios.forEach(portfolio => {
      const option = document.createElement('option');
      option.value = portfolio.portfolio_id;
      option.textContent = portfolio.portfolio_name;
      portfolioSelect.appendChild(option);
    });
  } catch (error) {
    console.error('Failed to load portfolios:', error);
  }
}

async function initialize() {
  try {
    assetRender.showLoadingState();
    await loadAssets();
    await loadPortfolios();
    renderAssetList();
  } catch (error) {
    assetRender.showErrorState(error.message);
  }
}

function renderAssetList() {
  const displayAssets = getDisplayAssets();
  assetRender.renderAssetList(displayAssets, favouriteAssets);

  // Reapply selected class to currentAssetId if it exists in the list
  if (currentAssetId) {
    const selectedElement = document.querySelector(`div[data-asset-id="${currentAssetId}"]`);
    if (selectedElement) {
      selectedElement.classList.add('asset-selected');
    }
  }
}

async function setTab(tab) {
  currentTab = tab;
  searchQuery = '';
  document.getElementById('assetSearch').value = '';

  if (tab === 'favourites') {
    try {
      favouriteAssets = await assetApi.fetchFavouriteAssets();
    } catch (error) {
      console.error('Failed to load favourite assets:', error);
    }
  }

  renderAssetList();
}

function setSearchQuery(query) {
  searchQuery = query;
  renderAssetList();
}

async function selectAsset(assetId) {
  try {
    selectedAsset = allAssets.find(a => a.asset_id === assetId);
    const quote = await assetApi.fetchQuote(assetId);
    currentAssetPrice = quote.price;

    // Display asset name
    const assetNameDisplay = document.getElementById('assetNameDisplay');
    assetNameDisplay.textContent = selectedAsset ? `${selectedAsset.asset_name} (${selectedAsset.asset_id})` : '';

    assetRender.displayAssetDetails(quote);
  } catch (error) {
    console.error('Failed to select asset:', error);
    assetRender.showAssetDetailsError(error.message);
  }
}

async function toggleFavourite(assetId) {
  const asset = allAssets.find(a => a.asset_id === assetId);
  if (!asset) return;

  const isFavourite = favouriteAssets.some(a => a.asset_id === assetId);
  const newStatus = !isFavourite;

  try {
    await assetApi.updateFavouriteStatus(assetId, newStatus);

    if (newStatus) {
      favouriteAssets.push(asset);
    } else {
      favouriteAssets = favouriteAssets.filter(a => a.asset_id !== assetId);
    }

    renderAssetList();
  } catch (error) {
    console.error('Failed to update favourite status:', error);
  }
}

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
    const history = await assetApi.fetchHistory(assetId, dateRange.start, dateRange.end);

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
  if (allAssets.length > 0) {
    const defaultAssetId = allAssets[0].asset_id;
    currentAssetId = defaultAssetId;
    await selectAsset(defaultAssetId);
    await updateChart(defaultAssetId, currentTimeframe);

    // Highlight the default asset
    const defaultAssetElement = document.querySelector(`div[data-asset-id="${defaultAssetId}"]`);
    if (defaultAssetElement) {
      defaultAssetElement.classList.add('asset-selected');
    }
  }
}

function updateTabUI(activeTabId) {
  const activeTab = document.getElementById(activeTabId);
  const inactiveTab = activeTabId === 'assetTab' ? document.getElementById('favouritesTab') : document.getElementById('assetTab');

  activeTab.classList.remove('bg-white', 'text-secondary');
  activeTab.classList.add('bg-secondary', 'text-white');

  inactiveTab.classList.remove('bg-secondary', 'text-white');
  inactiveTab.classList.add('bg-white', 'text-secondary');
}

function initializeApp() {
  // Tab switching
  document.getElementById('assetTab').addEventListener('click', () => {
    updateTabUI('assetTab');
    setTab('asset');
  });

  document.getElementById('favouritesTab').addEventListener('click', () => {
    updateTabUI('favouritesTab');
    setTab('favourites');
  });

  // Search functionality
  document.getElementById('assetSearch').addEventListener('input', (e) => {
    setSearchQuery(e.target.value);
  });

  // Asset list click handler
  document.getElementById('assetList').addEventListener('click', async (e) => {
    const favoriteBtn = e.target.closest('.favorite-btn');
    if (favoriteBtn) {
      e.stopPropagation();
      const assetId = favoriteBtn.dataset.assetId;

      // Optimistic UI update: immediately change button style
      const isFavourite = favouriteAssets.some(a => a.asset_id === assetId);
      if (isFavourite) {
        favoriteBtn.style.color = '#E8E8E8';
        favoriteBtn.textContent = '☆';
      } else {
        favoriteBtn.style.color = '#FFD700';
        favoriteBtn.textContent = '★';
      }

      toggleFavourite(assetId);
      return;
    }

    const div = e.target.closest('div[data-asset-id]');
    if (!div) return;
    const assetId = div.dataset.assetId;

    // Remove selected class from all assets
    document.querySelectorAll('div[data-asset-id]').forEach(el => {
      el.classList.remove('asset-selected');
    });

    // Add selected class to clicked asset
    div.classList.add('asset-selected');

    currentAssetId = assetId;
    await selectAsset(assetId);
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
    const qty = parseFloat(quantityInput.value) || 0;
    const total = qty * currentAssetPrice;
    orderTotal.textContent = '$ ' + total.toFixed(2);
  });

  // Confirm order
  document.getElementById('confirmOrder').addEventListener('click', async () => {
    const portfolioSelect = document.getElementById('orderPortfolio');
    const quantity = parseFloat(document.getElementById('quantity').value);
    const actionRadios = document.querySelectorAll('input[name="action"]');
    const selectedAction = Array.from(actionRadios).find(r => r.checked)?.value;

    // Validation
    if (!currentAssetId) {
      showOrderMessage('Please select an asset', 'error');
      return;
    }
    if (!portfolioSelect.value) {
      showOrderMessage('Please select a portfolio', 'error');
      return;
    }
    if (!quantity || quantity <= 0) {
      showOrderMessage('Please enter a valid quantity', 'error');
      return;
    }
    if (!selectedAction) {
      showOrderMessage('Please select an action (BUY or SELL)', 'error');
      return;
    }

    const total = quantity * currentAssetPrice;

    const transactionData = {
      portfolio_id: portfolioSelect.value,
      asset_id: currentAssetId,
      quantity: quantity,
      price: currentAssetPrice
    };

    try {
      const confirmBtn = document.getElementById('confirmOrder');
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Processing...';

      const isBuy = selectedAction === 'buy';
      if (isBuy) {
        await transactionApi.saveBuyTransaction(transactionData);
      } else {
        await transactionApi.saveSellTransaction(transactionData);
      }

      showOrderMessage(
        `✓ ${selectedAction.toUpperCase()} order confirmed! ${quantity} ${currentAssetId} @ $${currentAssetPrice.toFixed(2)} each (Total: $${total.toFixed(2)})`,
        'success'
      );

      // Clear form
      document.getElementById('quantity').value = '';
      document.getElementById('orderTotal').textContent = '$ 0.00';

      // Auto-hide message after 5 seconds
      setTimeout(hideOrderMessage, 5000);

      confirmBtn.disabled = false;
      confirmBtn.textContent = 'Confirm';
    } catch (error) {
      showOrderMessage(`✕ Failed to save transaction: ${error.message}`, 'error');
      document.getElementById('confirmOrder').disabled = false;
      document.getElementById('confirmOrder').textContent = 'Confirm';
    }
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
      maintainAspectRatio: false,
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
  initialize().then(() => {
    loadDefaultAssetDetails();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
