export function formatMonetaryValue(value) {
  const formattedValue = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
  return formattedValue;
}

export function renderPortfolioDropdown(portfolios) {
  const select = document.querySelector("#portfolioSelect");
  select.innerHTML = '<option value="">-- Select a portfolio --</option>';

  const allOption = document.createElement("option");
  allOption.value = 'all';
  allOption.textContent = 'All Portfolios';
  select.appendChild(allOption);

  portfolios.forEach(portfolio => {
    const option = document.createElement("option");
    option.value = portfolio.portfolio_id;
    option.textContent = portfolio.portfolio_name;
    select.appendChild(option);
  });
}

export function renderPortfoliosList(portfolios) {
  const portfolioList = document.getElementById("portfolioList");
  portfolioList.innerHTML = '<div class="font-semibold text-secondary mb-4">Your Portfolios</div>';
  
  portfolios.forEach((portfolio,index) => {
        const name = portfolio.portfolio_name;
        const balance = typeof portfolio.portfolio_balance === 'number'
          ? `$${portfolio.portfolio_balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : portfolio.portfolio_balance;
        portfolioList.innerHTML += `
          <div class="text-sm text-secondary mb-3 ${index > 0 ? 'pt-3 border-t border-gray-200' : ''}">📍 ${name}</div>
          <div class="text-lg font-bold ${index % 2 === 0 ? 'text-primary' : 'text-secondary'} mb-4"> ${balance}</div>
          <button 
          class="editPortfolioBtn px-3 py-1 text-xs border-2 border-secondary rounded-lg hover:bg-secondary hover:text-white transition"
          data-id="${portfolio.id}">
          Edit
          </button>
        `;
  });
}
      