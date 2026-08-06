import { createDeposit, createWithdrawal, saveBuyTransaction, saveSellTransaction } from '../api/transactions.js';
import { loadTransactionsForPortfolio, initializePortfolioInfo, getSelectedPortfolioId, refreshPortfolios } from '../pages/home.js';

function showPortfolioMessage(message, type) {
  const messageEl = document.getElementById('portfolioMessage');
  messageEl.textContent = message;
  messageEl.classList.remove('hidden', 'bg-success', 'text-white', 'bg-accent');

  if (type === 'success') {
    messageEl.classList.add('bg-success', 'text-white');
  } else if (type === 'error') {
    messageEl.classList.add('bg-accent', 'text-white');
  }

  messageEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hidePortfolioMessage() {
  const messageEl = document.getElementById('portfolioMessage');
  messageEl.classList.add('hidden');
}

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

  const validPortfolios = portfolios.filter(p => p && p.portfolio_name !== undefined);

  if (validPortfolios.length === 0) {
    portfolioList.innerHTML += '<div class="text-sm text-secondary opacity-70">No portfolios available</div>';
    return;
  }

  validPortfolios.forEach((portfolio, index) => {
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
  initializePortfolioModal(validPortfolios);
}

export function initializePortfolioModal(portfolios) {
    const modal = document.getElementById("portfolioModal");
    const form = document.getElementById("portfolioForm");
    const cancelBtn = document.getElementById("portfolioModalCancel");

    // Clone form to remove old event listeners
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);
    const updatedForm = document.getElementById("portfolioForm");

    // Clone cancel button to remove old event listeners
    const newCancelBtn = cancelBtn.cloneNode(true);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    const updatedCancelBtn = document.getElementById("portfolioModalCancel");

    attachEditListeners(portfolios);

    updatedCancelBtn.addEventListener("click", () => {
        modal.classList.add("hidden");
    });

    updatedForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const portfolioId = Number(modal.dataset.editId);
        const transactionType = document.getElementById("transactionType").value;
        const amount = Number(document.getElementById("transactionAmount").value);
        let submitBtn = document.getElementById("portfolioModalSave");

        try {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Processing...';

          if (transactionType === 'deposit') {
            await createDeposit({
              portfolio_id: portfolioId,
              amount: amount
            });
          } else if (transactionType === 'withdraw') {
            await createWithdrawal({
              portfolio_id: portfolioId,
              amount: amount
            });
          }

          showPortfolioMessage(
            `✓ ${transactionType.toUpperCase()} confirmed! $${amount.toFixed(2)}`,
            'success'
          );

          // Refresh portfolios, transactions, and portfolio info
          const updatedPortfolios = await refreshPortfolios();
          const selectedId = getSelectedPortfolioId();
          if (selectedId) {
            await loadTransactionsForPortfolio(selectedId === 'all' ? 'all' : selectedId);
            if (selectedId !== 'all') {
              const selectedPortfolio = updatedPortfolios.find(p => p.portfolio_id === selectedId || p.portfolio_id === parseInt(selectedId));
              if (selectedPortfolio) {
                renderPortfoliosList([selectedPortfolio]);
              }
            }
          }
          await initializePortfolioInfo(updatedPortfolios);

          // Get fresh button reference after DOM updates
          submitBtn = document.getElementById("portfolioModalSave");
          const form = document.getElementById("portfolioForm");

          setTimeout(() => {
            modal.classList.add("hidden");
            form.reset();
            hidePortfolioMessage();
          }, 2000);

          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Save';
          }

        } catch (error) {
          showPortfolioMessage(`✕ Failed to save transaction: ${error.message}`, 'error');
          // Get fresh button reference for error case too
          submitBtn = document.getElementById("portfolioModalSave");
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Save';
          }
        }
    });
}

function attachEditListeners(portfolios) {
  document.querySelectorAll(".editPortfolioBtn").forEach(button => {
    // Clone button to remove old event listeners
    const newButton = button.cloneNode(true);
    button.parentNode.replaceChild(newButton, button);

    newButton.addEventListener("click", () => {
      const id = Number(newButton.dataset.id);
      const portfolio = portfolios.find(p => p.portfolio_id === id || p.portfolio_id === parseInt(id));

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

      