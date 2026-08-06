import { apiRequest } from './client.js';
import { getPortfolios } from './portfolios.js';

export async function saveBuyTransaction(transactionData) {
  try {
    const response = await apiRequest('/transactions/create_buy', {
      method: 'POST',
      body: JSON.stringify(transactionData)
    });
    return response;
  } catch (error) {
    console.error('Failed to save BUY transaction:', error);
    throw error;
  }
}

export async function saveSellTransaction(transactionData) {
  try {
    const response = await apiRequest('/transactions/create_sell', {
      method: 'POST',
      body: JSON.stringify(transactionData)
    });
    return response;
  } catch (error) {
    console.error('Failed to save SELL transaction:', error);
    throw error;
  }
}

export async function getTransactionsByPortfolio(portfolioId) {
  try {
    const data = await apiRequest(`/transactions/portfolio/${portfolioId}/all`);
    return data.map(trans => formatTransaction(trans));
  } catch (error) {
    console.error(`Error fetching transactions for portfolio ${portfolioId}:`, error);
    throw error;
  }
}

function formatTransaction(trans) {
  const amount = parseFloat(trans.transaction_total);
  const isPositive = trans.transaction_type === 'buy' || trans.transaction_type === 'deposit';
  return {
    id: trans.transaction_id,
    portfolioId: trans.portfolio_id,
    assetId: trans.asset_id,
    asset: trans.asset_id,
    type: trans.transaction_type,
    quantity: trans.transaction_quantity,
    price: trans.transaction_price,
    date: trans.transaction_date,
    total: trans.transaction_total,
    balance: trans.balance_after_transaction,
    amount: `${isPositive ? '+' : '-'}$${Math.abs(amount).toFixed(2)}`
  };
}

export function createDeposit(transactionData) {
    return apiRequest("/transactions/create_deposit", {
        method: "POST",
        body: JSON.stringify({
            portfolio_id: transactionData.portfolio_id,
            amount: transactionData.amount
        })
    });
}

export function createWithdrawal(transactionData) {
    return apiRequest("/transactions/create_withdrawal", {
        method: "POST",
        body: JSON.stringify({
            portfolio_id: transactionData.portfolio_id,
            amount: transactionData.amount
        })
    });
}

export function updateTransaction(id, updates) {
    return apiRequest(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
}

export function deleteTransaction(id) {
    return apiRequest(`/transactions/${id}`, { method: 'DELETE' });
}

export async function getTransactions() {
  try {
    const portfolios = await getPortfolios();
    const allTransactions = [];

    for (const portfolio of portfolios) {
      try {
        const data = await apiRequest(`/transactions/portfolio/${portfolio.portfolio_id}/all`);
        allTransactions.push(...data);
      } catch (error) {
        console.error(`Failed to fetch transactions for portfolio ${portfolio.portfolio_id}:`, error);
      }
    }

    return allTransactions.map(trans => formatTransaction(trans));
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
}
