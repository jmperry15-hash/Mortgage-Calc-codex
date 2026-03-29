// Get the input and output elements from the page
const homePriceInput = document.getElementById("homePrice");
const downPaymentInput = document.getElementById("downPayment");
const interestRateInput = document.getElementById("interestRate");
const loanTermYearsInput = document.getElementById("loanTermYears");
const calculateButton = document.getElementById("calculateButton");

const monthlyPaymentOutput = document.getElementById("monthlyPayment");
const annualPaymentOutput = document.getElementById("annualPayment");
const totalPaidOutput = document.getElementById("totalPaid");
const totalPrincipalPaidOutput = document.getElementById("totalPrincipalPaid");
const totalInterestPaidOutput = document.getElementById("totalInterestPaid");

// Turn a number into USD currency text like $1,234.56
function formatCurrency(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD"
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

  // 5) Use the mortgage formula to find monthly payment
  // payment = P * (r * (1 + r)^n) / ((1 + r)^n - 1)
  // where P = loan amount, r = monthly rate, n = number of months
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

  // 6) Calculate the other values we want to show
  const annualPayment = monthlyPayment * 12;
  const totalPaid = monthlyPayment * totalMonths;
  const totalPrincipalPaid = loanAmount;
  const totalInterestPaid = totalPaid - totalPrincipalPaid;

  // 7) Show all results on the page
  monthlyPaymentOutput.textContent = formatCurrency(monthlyPayment);
  annualPaymentOutput.textContent = formatCurrency(annualPayment);
  totalPaidOutput.textContent = formatCurrency(totalPaid);
  totalPrincipalPaidOutput.textContent = formatCurrency(totalPrincipalPaid);
  totalInterestPaidOutput.textContent = formatCurrency(totalInterestPaid);
}

// Connect button click to the calculator function
calculateButton.addEventListener("click", calculateMortgage);
