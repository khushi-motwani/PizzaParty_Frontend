export function showLoadingState() {
  const list = document.getElementById('assetList');
  list.innerHTML = '<li class="p-3 text-center text-secondary opacity-70">Loading assets...</li>';
}

export function showErrorState(message) {
  const list = document.getElementById('assetList');
  list.innerHTML = `<li class="p-3 text-center text-accent">Error: ${message}</li>`;
}

export function renderAssetList(displayAssets, favouriteAssets) {
  const list = document.getElementById('assetList');

  if (displayAssets.length === 0) {
    list.innerHTML = '<li class="p-3 text-center text-secondary opacity-70">No assets found</li>';
    return;
  }

  list.innerHTML = '';
  displayAssets.forEach(asset => {
    const li = document.createElement('li');
    li.innerHTML = createAssetListItemHTML(asset, favouriteAssets);
    list.appendChild(li);
  });
}

export function createAssetListItemHTML(asset, favouriteAssets) {
  const typeColors = {
    'EQUITY': '#D76E25',
    'STOCK': '#D76E25',
    'ETF': '#30983E',
    'BOND': '#9D5826',
    'CRYPTO': '#9C2913',
    'CRYPTOCURRENCY': '#9C2913',
    'COMMODITY': '#E9C590'
  };

  const assetTypeUpper = asset.asset_type?.toUpperCase()?.trim() || 'BOND';
  const tagColor = typeColors[assetTypeUpper] || '#9D5826';
  console.log('Asset:', asset.asset_name, 'Type:', asset.asset_type, 'Normalized:', assetTypeUpper, 'Color:', tagColor);
  const isFavourite = favouriteAssets.some(a => a.asset_id === asset.asset_id);
  const starIcon = isFavourite ? '★' : '☆';

  return `
    <div class="flex flex-col p-3 cursor-pointer hover:bg-cream rounded-lg transition border-l-4"
         data-asset-id="${asset.asset_id}"
         style="border-left-color: ${tagColor};"
         title="${asset.asset_name} (${asset.asset_type}) - ${asset.asset_sector}">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-semibold text-secondary">${asset.asset_name}</span>
        <div class="flex items-center gap-2">
          <span class="text-xs text-white px-2 py-1 rounded" style="background-color: ${tagColor};">${assetTypeUpper}</span>
          <button class="favorite-btn transition hover:scale-125"
                  data-asset-id="${asset.asset_id}"
                  style="font-size: 28px; color: ${isFavourite ? '#FFFFFF' : '#E8E8E8'}; background-color: ${isFavourite ? '#9D5826' : 'transparent'}; cursor: pointer; line-height: 1; padding: 0 4px; border-radius: 4px;">
            ${starIcon}
          </button>
        </div>
      </div>
      <div class="flex justify-between text-xs text-secondary opacity-60">
        <span>${asset.asset_id}</span>
        <span>${asset.asset_sector}</span>
      </div>
    </div>
  `;
}

export function displayAssetDetails(quote) {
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

export function showAssetDetailsError(message) {
  document.getElementById('assetPrice').textContent = 'Error loading';
}
