const CONFIG = {
  API_BASE_URL: 'http://127.0.0.1:5000'
};

class TransactionManager {
  constructor() {
    this.transactions = [];
  }

  async loadTransactions() {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/transaction/all`);
      const data = await response.json();
      this.transactions = data.map(trans => ({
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
      this.displayTransactions();
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  }

  displayTransactions() {
    const tbody = document.querySelector("#table-transactions tbody");
    tbody.innerHTML = "";

    this.transactions.forEach(transaction => {
      const tr = document.createElement("tr");
      const row = `<td>${transaction.id}</td><td>${transaction.portfolioId}</td><td>${transaction.assetId}</td><td>${transaction.type}</td><td>${transaction.quantity}</td><td>${transaction.price}</td><td>${transaction.date}</td><td>${transaction.total}</td><td>${transaction.balance}</td>`;
      tr.innerHTML = row;
      tbody.appendChild(tr);
    });
  }
}

let transactionManager = null;

function initializeTransactions() {
  transactionManager = new TransactionManager();
  transactionManager.loadTransactions();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeTransactions);
} else {
  initializeTransactions();
}
