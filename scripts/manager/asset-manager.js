class AssetManager {
  constructor(assetService) {
    this.allAssets = [];
    this.favouriteAssets = [];
    this.selectedAsset = null;
    this.currentTab = 'asset';
    this.searchQuery = '';
    this.assetService = assetService;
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

  async selectAsset(assetId) {
    try {
      this.selectedAsset = this.allAssets.find(a => a.asset_id === assetId);
      const quote = await this.assetService.fetchQuote(assetId);
      this.displayAssetDetails(quote);
    } catch (error) {
      console.error('Failed to select asset:', error);
      this.showAssetDetailsError(error.message);
    }
  }

  displayAssetDetails(quote) {
    const priceChange = quote.price - quote.previous_close;
    const priceChangePercent = ((priceChange / quote.previous_close) * 100).toFixed(2);
    const isPositive = priceChange >= 0;

    document.getElementById('assetPrice').textContent = `$ ${quote.price.toFixed(2)}`;

    const changeElement = document.getElementById('assetTodayChange');
    changeElement.textContent = `${isPositive ? '+' : ''}$ ${priceChange.toFixed(2)}`;
    changeElement.className = `font-semibold ${isPositive ? 'text-success' : 'text-accent'}`;

    const percentageElement = changeElement.nextElementSibling;
    percentageElement.textContent = `${isPositive ? '+' : ''}${priceChangePercent}%`;
    percentageElement.className = `text-xs mt-1 ${isPositive ? 'text-success' : 'text-accent'}`;
  }

  showAssetDetailsError(message) {
    document.getElementById('assetPrice').textContent = 'Error loading';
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
