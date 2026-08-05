import { apiRequest } from './client.js';

export async function getTransactions() {
  try {
    const data = await apiRequest('/transaction/all');
    return data.map(trans => ({
      id: trans.transaction_id,
      portfolioId: trans.portfolio_id,
      assetId: trans.asset_id,
      type: trans.transaction_type,
      quantity: trans.transaction_quantity,
      price: trans.transaction_price,
      date: trans.transaction_date,
      total: trans.transaction_total,
      balance: trans.balance_after_transaction
    }));
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
}
