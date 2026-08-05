export function renderTransactionsTable(transactions) {
  const tbody = document.querySelector("#table-transactions tbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  transactions.forEach(transaction => {
    const tr = document.createElement("tr");
    const row = `<td>${transaction.id}</td><td>${transaction.portfolioId}</td><td>${transaction.assetId}</td><td>${transaction.type}</td><td>${transaction.quantity}</td><td>${transaction.price}</td><td>${transaction.date}</td><td>${transaction.total}</td><td>${transaction.balance}</td>`;
    tr.innerHTML = row;
    tbody.appendChild(tr);
  });
}
