// Get the input elements from the page
const homePriceInput = document.getElementById("homePrice");
const downPaymentInput = document.getElementById("downPayment");
const interestRateInput = document.getElementById("interestRate");
const loanTermYearsInput = document.getElementById("loanTermYears");
const calculateButton = document.getElementById("calculateButton");

// Get the output elements for the summary results
const monthlyPaymentOutput = document.getElementById("monthlyPayment");
const annualPaymentOutput = document.getElementById("annualPayment");
const totalPaidOutput = document.getElementById("totalPaid");
const totalPrincipalPaidOutput = document.getElementById("totalPrincipalPaid");
const totalInterestPaidOutput = document.getElementById("totalInterestPaid");

// Get the output elements for the amortization table and chart
const amortizationTableBody = document.getElementById("amortizationTableBody");
const amortizationChart = document.getElementById("amortizationChart");

// Turn a number into USD currency text like $1,234.56
function formatCurrency(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD"
  });
}

// Turn a decimal into percent text like 42.18%
function formatPercent(value) {
  return value.toFixed(2) + "%";
}

// Clear any old table rows and chart rows before drawing new ones
function clearAmortizationOutputs() {
  amortizationTableBody.innerHTML = "";
  amortizationChart.innerHTML = "";
}

// Build the yearly amortization rows in the HTML table
function renderAmortizationTable(yearlyData) {
  yearlyData.forEach((yearRow) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${yearRow.year}</td>
      <td>${formatCurrency(yearRow.totalPaid)}</td>
      <td>${formatCurrency(yearRow.principalPaid)}</td>
      <td>${formatCurrency(yearRow.interestPaid)}</td>
      <td>${formatPercent(yearRow.principalPercent)}</td>
      <td>${formatPercent(yearRow.interestPercent)}</td>
    `;

    amortizationTableBody.appendChild(row);
  });
}

// Build a simple stacked bar chart for principal % vs interest % by year
function renderAmortizationChart(yearlyData) {
  yearlyData.forEach((yearRow) => {
    const chartRow = document.createElement("div");
    chartRow.className = "chart-row";

    // Year label on the left
    const label = document.createElement("div");
    label.className = "chart-label";
    label.textContent = `Year ${yearRow.year}`;

    // Stacked bar on the right
    const bar = document.createElement("div");
    bar.className = "chart-bar";

    const principalPart = document.createElement("div");
    principalPart.className = "chart-principal";
    principalPart.style.width = `${yearRow.principalPercent}%`;

    const interestPart = document.createElement("div");
    interestPart.className = "chart-interest";
    interestPart.style.width = `${yearRow.interestPercent}%`;

    bar.appendChild(principalPart);
    bar.appendChild(interestPart);

    // Data labels so each row clearly shows the percentages
    const values = document.createElement("div");
    values.className = "chart-values";
    values.textContent = `P: ${formatPercent(yearRow.principalPercent)} | I: ${formatPercent(yearRow.interestPercent)}`;

    chartRow.appendChild(label);
    chartRow.appendChild(bar);
    chartRow.appendChild(values);

    amortizationChart.appendChild(chartRow);
  });
}

// Run this when the user clicks the button
function calculateMortgage() {
  // 1) Read values from the input fields and convert to numbers
  const homePrice = Number(homePriceInput.value);
  const downPayment = Number(downPaymentInput.value);
  const annualInterestRate = Number(interestRateInput.value);
  const loanTermYears = Number(loanTermYearsInput.value);

  // 2) Calculate the loan amount (principal borrowed)
  const loanAmount = homePrice - downPayment;

  // 3) Convert annual interest rate (%) to monthly decimal rate
  // Example: 6% yearly -> 0.06 / 12 = 0.005 monthly
  const monthlyRate = annualInterestRate / 100 / 12;

  // 4) Convert loan term in years to total months
  const totalMonths = loanTermYears * 12;

  // 5) Keep the same monthly payment formula
  // payment = P * (r * (1 + r)^n) / ((1 + r)^n - 1)
  let monthlyPayment = 0;

  // If rate is 0%, avoid dividing by zero and do simple division
  if (monthlyRate === 0) {
    if (totalMonths > 0) {
      monthlyPayment = loanAmount / totalMonths;
    }
  } else {
    const powerPart = Math.pow(1 + monthlyRate, totalMonths);
    monthlyPayment = loanAmount * (monthlyRate * powerPart) / (powerPart - 1);
  }

  // 6) Monthly payment summary values
  const annualPayment = monthlyPayment * 12;
  const totalPaid = monthlyPayment * totalMonths;
  const totalPrincipalPaid = loanAmount;
  const totalInterestPaid = totalPaid - totalPrincipalPaid;

  // 7) Show summary values on the page
  monthlyPaymentOutput.textContent = formatCurrency(monthlyPayment);
  annualPaymentOutput.textContent = formatCurrency(annualPayment);
  totalPaidOutput.textContent = formatCurrency(totalPaid);
  totalPrincipalPaidOutput.textContent = formatCurrency(totalPrincipalPaid);
  totalInterestPaidOutput.textContent = formatCurrency(totalInterestPaid);

  // 8) Build the amortization breakdown by looping through each month
  clearAmortizationOutputs();

  let remainingBalance = loanAmount;
  const yearlyData = [];

  // Track totals for the current year while looping month by month
  let yearNumber = 1;
  let yearTotalPaid = 0;
  let yearPrincipalPaid = 0;
  let yearInterestPaid = 0;

  for (let month = 1; month <= totalMonths; month += 1) {
    // Interest for this month = remaining balance * monthly rate
    const interestPayment = remainingBalance * monthlyRate;

    // Principal for this month = full payment - interest part
    let principalPayment = monthlyPayment - interestPayment;

    // Protect against tiny rounding issues in the final month
    if (principalPayment > remainingBalance) {
      principalPayment = remainingBalance;
    }

    // Reduce remaining balance by this month's principal payment
    remainingBalance -= principalPayment;

    // Add this month into current year totals
    yearTotalPaid += monthlyPayment;
    yearPrincipalPaid += principalPayment;
    yearInterestPaid += interestPayment;

    // Every 12 months (or final month), finish this year and save it
    const isEndOfYear = month % 12 === 0;
    const isFinalMonth = month === totalMonths;

    if (isEndOfYear || isFinalMonth) {
      const principalPercent = yearTotalPaid > 0 ? (yearPrincipalPaid / yearTotalPaid) * 100 : 0;
      const interestPercent = yearTotalPaid > 0 ? (yearInterestPaid / yearTotalPaid) * 100 : 0;

      yearlyData.push({
        year: yearNumber,
        totalPaid: yearTotalPaid,
        principalPaid: yearPrincipalPaid,
        interestPaid: yearInterestPaid,
        principalPercent,
        interestPercent
      });

      // Reset counters for the next year
      yearNumber += 1;
      yearTotalPaid = 0;
      yearPrincipalPaid = 0;
      yearInterestPaid = 0;
    }
  }

  // 9) Draw yearly table and chart
  renderAmortizationTable(yearlyData);
  renderAmortizationChart(yearlyData);
}

// Connect button click to the calculator function
calculateButton.addEventListener("click", calculateMortgage);
