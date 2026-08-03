// Configuration
const CONFIG = {
  API_BASE_URL: 'http://127.0.0.1:5000'
};

// Asset Service - handles API communication
class AssetService {
  async fetchAllAssets() {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/assets/all`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch assets:', error);
      throw error;
    }
  }

  async fetchFavouriteAssets() {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/assets/favourite/all`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch favourite assets:', error);
      throw error;
    }
  }

  async updateFavouriteStatus(assetId, isFavourite) {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/assets/favourite`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset_id: assetId, is_favourite: isFavourite })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to update favourite status:', error);
      throw error;
    }
  }
}

// Application State Manager
class AssetManager {
  constructor() {
    this.allAssets = [];
    this.favouriteAssets = [];
    this.selectedAsset = null;
    this.currentTab = 'asset';
    this.searchQuery = '';
    this.assetService = new AssetService();
  }

  async initialize() {
    try {
      this.showLoadingState();
      await this.loadAssets();
      this.renderAssetList();
    } catch (error) {
      this.showErrorState(error.message);
    }
  }

  async loadAssets() {
    this.allAssets = await this.assetService.fetchAllAssets();
    this.favouriteAssets = await this.assetService.fetchFavouriteAssets();
  }

  getDisplayAssets() {
    const assets = this.currentTab === 'asset' ? this.allAssets : this.favouriteAssets;
    return this.filterAssets(assets, this.searchQuery);
  }

  filterAssets(assets, query) {
    if (!query.trim()) return assets;
    const lowerQuery = query.toLowerCase();
    return assets.filter(asset =>
      asset.asset_name.toLowerCase().includes(lowerQuery) ||
      asset.asset_id.toLowerCase().includes(lowerQuery)
    );
  }

  async setTab(tab) {
    this.currentTab = tab;
    this.searchQuery = '';
    document.getElementById('assetSearch').value = '';

    if (tab === 'favourites') {
      try {
        this.favouriteAssets = await this.assetService.fetchFavouriteAssets();
      } catch (error) {
        console.error('Failed to load favourite assets:', error);
      }
    }

    this.renderAssetList();
  }

  setSearchQuery(query) {
    this.searchQuery = query;
    this.renderAssetList();
  }

  selectAsset(assetId) {
    this.selectedAsset = this.allAssets.find(a => a.asset_id === assetId);
    console.log('Selected asset:', this.selectedAsset);
  }

  async toggleFavourite(assetId) {
    const asset = this.allAssets.find(a => a.asset_id === assetId);
    if (!asset) return;

    const isFavourite = this.favouriteAssets.some(a => a.asset_id === assetId);
    const newStatus = !isFavourite;

    try {
      await this.assetService.updateFavouriteStatus(assetId, newStatus);

      if (newStatus) {
        this.favouriteAssets.push(asset);
      } else {
        this.favouriteAssets = this.favouriteAssets.filter(a => a.asset_id !== assetId);
      }

      this.renderAssetList();
    } catch (error) {
      console.error('Failed to update favourite status:', error);
    }
  }

  showLoadingState() {
    const list = document.getElementById('assetList');
    list.innerHTML = '<li class="p-3 text-center text-secondary opacity-70">Loading assets...</li>';
  }

  showErrorState(message) {
    const list = document.getElementById('assetList');
    list.innerHTML = `<li class="p-3 text-center text-accent">Error: ${message}</li>`;
  }

  renderAssetList() {
    const displayAssets = this.getDisplayAssets();
    const list = document.getElementById('assetList');

    // Clear the list completely
    list.innerHTML = '';

    if (displayAssets.length === 0) {
      list.innerHTML = '<li class="p-3 text-center text-secondary opacity-70">No assets found</li>';
      return;
    }

    // Render all assets at once instead of joining
    displayAssets.forEach(asset => {
      const li = document.createElement('li');
      li.innerHTML = this.createAssetListItemHTML(asset);
      list.appendChild(li);
    });
  }

  createAssetListItemHTML(asset) {
    const typeColors = {
      'STOCK': '#D76E25',
      'ETF': '#30983E',
      'BOND': '#9D5826',
      'CRYPTO': '#9C2913',
      'COMMODITY': '#E9C590'
    };

    const barColor = typeColors[asset.asset_type] || '#9D5826';
    const widthPercent = Math.min(100, 40 + (asset.asset_name.length * 5));
    const isFavourite = this.favouriteAssets.some(a => a.asset_id === asset.asset_id);
    const starIcon = isFavourite ? '★' : '☆';

    return `
      <div class="flex flex-col p-3 cursor-pointer hover:bg-cream rounded-lg transition border-l-4"
           data-asset-id="${asset.asset_id}"
           style="border-left-color: ${barColor};"
           title="${asset.asset_name} (${asset.asset_type}) - ${asset.asset_sector}">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-semibold text-secondary">${asset.asset_name}</span>
          <div class="flex items-center gap-2">
            <span class="text-xs bg-secondary text-white px-2 py-1 rounded">${asset.asset_type}</span>
            <button class="favorite-btn transition hover:scale-125"
                    data-asset-id="${asset.asset_id}"
                    style="font-size: 28px; color: ${isFavourite ? '#FFD700' : '#E8E8E8'}; cursor: pointer; line-height: 1; padding: 0 4px;">
              ${starIcon}
            </button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-2">
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="h-2 rounded-full" style="width: ${widthPercent}%; background-color: ${barColor};"></div>
          </div>
        </div>
        <div class="flex justify-between text-xs text-secondary opacity-60">
          <span>${asset.asset_id}</span>
          <span>${asset.asset_sector}</span>
        </div>
      </div>
    `;
  }

}

// Initialize app only once
let assetManager = null;
let initialized = false;

function initializeApp() {
  if (initialized) return;
  initialized = true;

  assetManager = new AssetManager();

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

  // Load assets
  assetManager.initialize();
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
