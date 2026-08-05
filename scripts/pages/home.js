import { renderTransactions, getFilteredTransactions } from '../render/dashboard.js';
import { renderPortfolioDropdown, renderPortfoliosList, formatMonetaryValue } from '../render/portfolios.js';
import * as transactionApi from '../api/transactions.js';
import * as portfolioApi from '../api/portfolios.js';

let portfolios = [];
let transactions = [];
let selectedPortfolioId = null;

let currentFilter = 'all';
let currentPage = 1;
const itemsPerPage = 5;

async function loadTransactionsForPortfolio(portfolioId) {
  try {
    currentPage = 1;
    currentFilter = 'all';
    document.getElementById('transactionFilter').value = 'all';

    if (portfolioId === 'all') {
      transactions = await transactionApi.getTransactions();
    } else {
      const data = await transactionApi.getTransactionsByPortfolio(portfolioId);
      transactions = data;
    }
    console.log('Transactions loaded:', transactions);
    renderTransactions(transactions, currentFilter, currentPage, itemsPerPage);
  } catch (error) {
    console.error('Failed to load transactions for portfolio:', error);
    transactions = [];
    const tbody = document.getElementById('transactionTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-3 text-center text-secondary">Failed to load transactions</td></tr>';
    }
  }
}

async function initializePortfolioInfo(portfolios) {
  let count;
  let total;

  try {
    count = await portfolioApi.getPortfolioCount();
    console.log('Portfolios count:', count);
  } catch (error) {
    console.error('Failed to load portfolio count:', error);
  }
  try {
    total = await portfolioApi.getTotalBalance()
    console.log('Total balance of all portfolios:', total);
  } catch (error) {
    console.error('Failed to load total balance:', error);
  }

  document.getElementById("portfolioCount").innerText = count;
  document.getElementById("totalBalance").innerText = formatMonetaryValue(total);

}

function initializePortfolioSelect() {
  renderPortfolioDropdown(portfolios);

  document.getElementById('portfolioSelect').addEventListener('change', async (e) => {
    const portfolioList = document.getElementById('portfolioList');
    const portfolioContent = document.getElementById('portfolioContent');
    const selectedValue = e.target.value;

    if (!selectedValue) {
      portfolioList.classList.add('hidden');
      selectedPortfolioId = null;
      return;
    }

    selectedPortfolioId = selectedValue;
    portfolioContent.innerHTML = '';
    portfolioList.classList.remove('hidden');

    if (selectedValue === 'all') {
      portfolios.forEach(portfolio => {
        const name = portfolio.portfolio_name;
        const balance = typeof portfolio.portfolio_balance === 'number'
          ? `$${portfolio.portfolio_balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : portfolio.portfolio_balance;
        portfolioContent.innerHTML += `
          <div class="text-sm text-secondary mb-3">📍 ${name}</div>
          <div class="text-lg font-bold text-primary mb-4">${balance}</div>
        `;
      });
    } else {
      const portfolio = portfolios.find(p => p.portfolio_id === parseInt(selectedValue));
      if (portfolio) {
        const name = portfolio.portfolio_name;
        const balance = typeof portfolio.portfolio_balance === 'number'
          ? `$${portfolio.portfolio_balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : portfolio.portfolio_balance;
        portfolioContent.innerHTML = `
          <div class="text-sm text-secondary mb-3">📍 ${name}</div>
          <div class="text-lg font-bold text-primary">${balance}</div>
        `;
      }
    }

    await loadTransactionsForPortfolio(selectedValue === 'all' ? 'all' : parseInt(selectedValue));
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

async function initializeApp() {
  try {
    portfolios = await portfolioApi.getPortfolios();
    console.log('Portfolios loaded:', portfolios);
  } catch (error) {
    console.error('Failed to load portfolios:', error);
    portfolios = [];
  }

  initializePortfolioSelect(portfolios);
  initializePortfolioInfo(portfolios);
  initializeTransactionFilter();
  initializeCharts();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
