const typeColors = {
  buy: { bg: 'bg-success', label: 'BUY' },
  sell: { bg: 'bg-accent', label: 'SELL' },
  deposit: { bg: 'bg-primary', label: 'DEPOSIT' },
  withdrawal: { bg: 'bg-accent', label: 'WITHDRAWAL' }
};

function getTypeInfo(type) {
  const normalized = type.toLowerCase();
  return typeColors[normalized] || { bg: 'bg-secondary', label: normalized.toUpperCase() };
}

export function getFilteredTransactions(transactions, currentFilter) {
  if (currentFilter === 'all') {
    return transactions;
  }
  return transactions.filter(t => t.type.toLowerCase() === currentFilter.toLowerCase());
}

export function renderTransactions(transactions, currentFilter, currentPage, itemsPerPage) {
  if (!transactions || transactions.length === 0) {
    const tbody = document.getElementById('transactionTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-3 text-center text-secondary">No transactions found</td></tr>';
    }
    document.getElementById('currentPage').textContent = 1;
    document.getElementById('totalPages').textContent = 0;
    document.getElementById('prevBtn').disabled = true;
    document.getElementById('nextBtn').disabled = true;
    return;
  }

  const filtered = getFilteredTransactions(transactions, currentFilter);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const pageTransactions = filtered.slice(startIdx, endIdx);

  const tbody = document.getElementById('transactionTableBody');
  if (!tbody) {
    console.error('Transaction table body element not found');
    return;
  }

  tbody.innerHTML = pageTransactions.map((t, index) => {
    const typeInfo = getTypeInfo(t.type);
    const isLastRow = index === pageTransactions.length - 1;
    return `
      <tr class="bg-white hover:bg-gray-50 transition" style="${isLastRow ? '' : 'border-bottom: 1px solid #e5e7eb;'}">
        <td class="px-4 py-3 text-secondary">${t.date}</td>
        <td class="px-4 py-3"><span class="${typeInfo.bg} text-white px-3 py-1 rounded-lg text-xs font-semibold">${typeInfo.label}</span></td>
        <td class="px-4 py-3 text-secondary">${t.asset}</td>
        <td class="px-4 py-3 ${t.amount.startsWith('+') ? 'text-success' : 'text-accent'} font-semibold">${t.amount}</td>
      </tr>
    `;
  }).join('');

  document.getElementById('currentPage').textContent = currentPage;
  document.getElementById('totalPages').textContent = totalPages;
  document.getElementById('prevBtn').disabled = currentPage === 1;
  document.getElementById('nextBtn').disabled = currentPage === totalPages || totalPages === 0;
}
