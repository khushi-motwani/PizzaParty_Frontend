
function formatMonetaryValue(value) {
        formattedValue = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(value);
        return formattedValue
    }

async function countPortfolios() {
        try {
            const response = await fetch('http://127.0.0.1:5000/portfolios/count');
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const data = await response.json();
            return data.count;   // return only the number
        } catch (error) {
            console.error('Failed to fetch portfolio count:', error);
            throw error;
        }
    }

async function getTotalBalance() {
    try {
        const response = await fetch ('http://127.0.0.1:5000/portfolios/total-balance');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        return data.total_balance;   // return only the number
    } catch (error) {
    console.error('Failed to fetch total portfolio balance:', error);
    throw error;
    }
}
    
class PortfolioManager {
    constructor() {
    this.allPortfolios = [];
    }

    async loadAllPortfolios() {
        try {
            const response = await fetch('http://127.0.0.1:5000/portfolios/all');
            const data = await response.json();

            this.allPortfolios = data.map(portf => ({
                id: portf.portfolio_id,
                name: portf.portfolio_name,
                balance: portf.portfolio_balance
            }));

            this.displayPortfolios(this.allPortfolios);

        } catch (error) {
            console.error('Error fetching portfolios:', error);
        }
    }

    async displayPortfolios(allPortfolios) {
        const count = await countPortfolios();
        document.getElementById("portfolioCount").innerText = count;

        const total = await getTotalBalance();
        document.getElementById("totalBalance").innerText = formatMonetaryValue(total);

        this.portfoliosDropdown(allPortfolios);
        this.populatePortfoliosList(allPortfolios);
    }

    portfoliosDropdown(portfolios) {
        const select = document.querySelector("#portfolioSelect");
        // Remove any existing options except the default
        select.innerHTML = '<option value="">All Portfolios</option>';
        portfolios.forEach(portfolio => {
                const option = document.createElement("option");
                option.value = portfolio.id;
                option.textContent = portfolio.name;
                select.appendChild(option);
        });
    }

    populatePortfoliosList(portfolios) { 
        const portfolioList = document.getElementById("portfolioList");
        portfolioList.innerHTML = '<div class="font-semibold text-secondary mb-4">Your Portfolios</div>';

        portfolios.forEach((portfolio, index) => {
            portfolioList.innerHTML += `
            <div class="text-sm text-secondary mb-3 ${index > 0 ? 'pt-3 border-t border-gray-200' : ''}">
                    &middot ${portfolio.name}
                </div>
                <div class="text-lg font-bold ${index % 2 === 0 ? 'text-primary' : 'text-secondary'} mb-4">
                    ${Number(portfolio.balance).toLocaleString(undefined, {
                        minimumFractionDigits: 2, maximumFractionDigits: 2
                    })}
                </div>
            `;
        });
    }
}

let portfolioManager = null;

function initializePortfolios() {
  portfolioManager = new PortfolioManager();
  portfolioManager.loadAllPortfolios();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializePortfolios);
} else {
  initializePortfolios();
}
