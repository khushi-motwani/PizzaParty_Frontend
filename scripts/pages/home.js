import { renderTransactions, getFilteredTransactions } from '../render/dashboard.js';

const portfolios = {
  'portfolio-a': { name: 'Portfolio A', balance: '$85,230.50' },
  'portfolio-b': { name: 'Portfolio B', balance: '$38,226.28' },
  'crypto': { name: 'Crypto Holdings', balance: '$0.00' }
};

const transactions = [
  { date: '2026-08-01', type: 'buy', asset: 'AAPL', amount: '+$5,230.00' },
  { date: '2026-07-31', type: 'sell', asset: 'TSLA', amount: '-$3,150.50' },
  { date: '2026-07-30', type: 'deposit', asset: 'USD', amount: '+$10,000.00' },
  { date: '2026-07-29', type: 'buy', asset: 'VOO', amount: '+$2,500.00' },
  { date: '2026-07-28', type: 'sell', asset: 'MSFT', amount: '-$1,234.78' }
];

let currentFilter = 'all';
let currentPage = 1;
const itemsPerPage = 5;

function initializePortfolioSelect() {
  document.getElementById('portfolioSelect').addEventListener('change', (e) => {
    const portfolioList = document.getElementById('portfolioList');
    const portfolioContent = document.getElementById('portfolioContent');
    const selectedValue = e.target.value;

    if (!selectedValue) {
      portfolioList.classList.add('hidden');
      return;
    }

    portfolioContent.innerHTML = '';
    portfolioList.classList.remove('hidden');

    if (selectedValue === 'all') {
      Object.entries(portfolios).forEach(([key, data]) => {
        portfolioContent.innerHTML += `
          <div class="text-sm text-secondary mb-3">📍 ${data.name}</div>
          <div class="text-lg font-bold text-primary mb-4">${data.balance}</div>
        `;
      });
    } else {
      const portfolio = portfolios[selectedValue];
      portfolioContent.innerHTML = `
        <div class="text-sm text-secondary mb-3">📍 ${portfolio.name}</div>
        <div class="text-lg font-bold text-primary">${portfolio.balance}</div>
      `;
    }
  });
}

function initializeTransactionFilter() {
  document.getElementById('transactionFilter').addEventListener('change', (e) => {
    currentFilter = e.target.value;
    currentPage = 1;
    renderTransactions(transactions, currentFilter, currentPage, itemsPerPage);
  });

  document.getElementById('prevBtn').addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      renderTransactions(transactions, currentFilter, currentPage, itemsPerPage);
    }
  });

  document.getElementById('nextBtn').addEventListener('click', () => {
    const filtered = getFilteredTransactions(transactions, currentFilter);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      renderTransactions(transactions, currentFilter, currentPage, itemsPerPage);
    }
  });

  renderTransactions(transactions, currentFilter, currentPage, itemsPerPage);
}

function initializeCharts() {
  const performanceCtx = document.getElementById('performanceChart').getContext('2d');
  new Chart(performanceCtx, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
      datasets: [{
        label: 'Portfolio Value',
        data: [50000, 52500, 51800, 55000, 60000, 65000, 70000, 123456.78],
        borderColor: '#D76E25',
        backgroundColor: 'rgba(215, 110, 37, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#D76E25',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: { color: '#9D5826' },
          grid: { color: 'rgba(157, 88, 38, 0.1)' }
        },
        x: {
          ticks: { color: '#9D5826' },
          grid: { color: 'rgba(157, 88, 38, 0.1)' }
        }
      }
    }
  });

  const breakdownCtx = document.getElementById('breakdownChart').getContext('2d');
  new Chart(breakdownCtx, {
    type: 'doughnut',
    data: {
      labels: ['Tech (45%)', 'Finance (25%)', 'Energy (15%)', 'Healthcare (15%)'],
      datasets: [{
        data: [45, 25, 15, 15],
        backgroundColor: ['#D76E25', '#9D5826', '#9C2913', '#30983E'],
        borderColor: '#E9C590',
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#9D5826', padding: 15 }
        }
      }
    }
  });
}

function initializeApp() {
  initializePortfolioSelect();
  initializeTransactionFilter();
  initializeCharts();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
