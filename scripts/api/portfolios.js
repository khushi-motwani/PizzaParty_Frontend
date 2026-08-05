import { apiRequest } from './client.js';

export async function getPortfolios() {
  try {
    return await apiRequest('/portfolios/all');
  } catch (error) {
    console.error('Failed to fetch portfolios:', error);
    throw error;
  }
}

export async function getPortfolioCount() {
  try {
    const data = await apiRequest('/portfolios/count');
    return data.count;
  } catch (error) {
    console.error('Failed to fetch portfolio count:', error);
    throw error;
  }
}

export async function getTotalBalance() {
  try {
    const data = await apiRequest('/portfolios/total-balance');
    return data.total_balance;
  } catch (error) {
    console.error('Failed to fetch total portfolio balance:', error);
    throw error;
  }
}
