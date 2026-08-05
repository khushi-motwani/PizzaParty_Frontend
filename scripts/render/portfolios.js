import { createDeposit} from '../api/transactions.js';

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
          <div class="text-lg font-bold ${index % 2 === 0 ? 'text-primary' : 'text-secondary'} mb-4"> ${formatMonetaryValue(balance)}</div>
          <button 
          class="editPortfolioBtn px-3 py-1 text-xs border-2 border-secondary rounded-lg hover:bg-secondary hover:text-white transition"
          data-id="${portfolio.portfolio_id}">
          Edit
          </button>
        `
  });
  initializePortfolioModal();
}

export function initializePortfolioModal() {
    const modal = document.getElementById("portfolioModal");
    const form = document.getElementById("portfolioForm");
    
    attachEditListeners(portfolios);

    document.getElementById("portfolioModalCancel")
        .addEventListener("click", () => {
            modal.classList.add("hidden");
        });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const portfolioId = Number(modal.dataset.editId);
        const transactionType = document.getElementById("transactionType").value;
        const quantity = Number(document.getElementById("transactionAmount").value);

        // TODO: add validation of input
        try {
          await createTransaction({
            portfolio_id: portfolioId, 
            asset_id: NaN, 
            transaction_type: transactionType, 
            quantity: quantity, 
            price: NaN,
          });

          // Close the modal after a successful API call
          modal.classList.add("hidden");
          // clear the form
          form.reset();

        } catch (error) {
          console.error(error);
          alert("Failed to create transaction.");
        }
    });
}

function attachEditListeners(portfolios) {
  document.querySelectorAll(".editPortfolioBtn").forEach(button => {
    button.addEventListener("click", () => {
      console.log("Button clicked");
      const id = Number(button.dataset.id);

      const portfolio = portfolios.find(
        p => p.portfolio_id === id
      );

      console.log(portfolio);

      if (portfolio) {
        openEditPortfolioModal(portfolio);
      }
    });
  });
}

function openEditPortfolioModal(portfolio) {
    const modal = document.getElementById("portfolioModal");

    document.getElementById("portfolioModalTitle").textContent = "Update Portfolio";
    document.getElementById("portfolioNameInput").value = portfolio.portfolio_name;
    document.getElementById("transactionAmount").value = "";
    document.getElementById("transactionType").value = "deposit";

    modal.dataset.editId = portfolio.portfolio_id;

    modal.classList.remove("hidden");
}

      