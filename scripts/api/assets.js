import { apiRequest } from './client.js';

export async function fetchAllAssets() {
  try {
    return await apiRequest('/assets/all');
  } catch (error) {
    console.error('Failed to fetch assets:', error);
    throw error;
  }
}

export async function fetchFavouriteAssets() {
  try {
    return await apiRequest('/assets/favourite/all');
  } catch (error) {
    console.error('Failed to fetch favourite assets:', error);
    throw error;
  }
}

export async function fetchQuote(ticker) {
  try {
    return await apiRequest(`/finance/quote/${ticker}`);
  } catch (error) {
    console.error('Failed to fetch quote:', error);
    throw error;
  }
}

export async function fetchHistory(ticker, start, end) {
  try {
    const url = new URL(`http://127.0.0.1:5000/finance/history/${ticker}`);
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

export async function updateFavouriteStatus(assetId, isFavourite) {
  try {
    return await apiRequest('/assets/favourite', {
      method: 'PUT',
      body: JSON.stringify({ asset_id: assetId, is_favourite: isFavourite })
    });
  } catch (error) {
    console.error('Failed to update favourite status:', error);
    throw error;
  }
}
