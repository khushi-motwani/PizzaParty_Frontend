class AssetService {
  constructor(apiBaseUrl) {
    this.apiBaseUrl = apiBaseUrl || 'http://127.0.0.1:5000';
  }

  async fetchAllAssets() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/assets/all`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch assets:', error);
      throw error;
    }
  }

  async fetchFavouriteAssets() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/assets/favourite/all`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch favourite assets:', error);
      throw error;
    }
  }

  async fetchQuote(ticker) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/finance/quote/${ticker}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch quote:', error);
      throw error;
    }
  }

  async fetchHistory(ticker, start, end) {
    try {
      const url = new URL(`${this.apiBaseUrl}/finance/history/${ticker}`);
      if (start) url.searchParams.append('start', start);
      if (end) url.searchParams.append('end', end);
      const response = await fetch(url.toString());
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch history:', error);
      throw error;
    }
  }

  async updateFavouriteStatus(assetId, isFavourite) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/assets/favourite`, {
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
