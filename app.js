
const META = {
  MXN: { flag: "🇲🇽", locale: "es-MX", name: "Pesos mexicanos" },
  USD: { flag: "🇺🇸", locale: "en-US", name: "Dólar estadounidense" },
  EUR: { flag: "🇪🇺", locale: "de-DE", name: "Euro" },
  GBP: { flag: "🇬🇧", locale: "en-GB", name: "Libra esterlina" },
  JPY: { flag: "🇯🇵", locale: "ja-JP", name: "Yen japonés" },
};


let exampleRatesBaseUSD = {
  USD: 1,
  MXN: 18.5,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 154.0,
};


class CurrencyConverter {
  constructor(rates) {
    this.rates = rates;
  }

  convert(amount, from, to) {
    const amountInUSD = amount / this.rates[from];
    return amountInUSD * this.rates[to];
  }

  convertAll(amount, from) {
    const result = {};
    for (const code in this.rates) {
      result[code] = this.convert(amount, from, code);
    }
    return result;
  }
}


const converter = new CurrencyConverter(exampleRatesBaseUSD);


const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("fromCurrency");
const convertBtn = document.getElementById("convertBtn");
const fetchRatesBtn = document.getElementById("fetchRatesBtn");
const resultsEl = document.getElementById("results");
const infoEl = document.getElementById("info");


function formatCurrency(value, code) {
  return new Intl.NumberFormat(META[code].locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: code === "JPY" ? 0 : 2,
  }).format(value);
}


function renderResults() {
  const amount = parseFloat(amountInput.value);
  const from = fromSelect.value;

  if (isNaN(amount) || amount <= 0) {
    resultsEl.innerHTML = "<p>Introduce una cantidad válida.</p>";
    return;
  }

  const conversions = converter.convertAll(amount, from);
  resultsEl.innerHTML = Object.keys(conversions)
    .map(
      (code) => `
      <div class="card">
        <div class="flag">${META[code].flag}</div>
        <div>${META[code].name}</div>
        <div class="amount">${formatCurrency(conversions[code], code)}</div>
      </div>`
    )
    .join("");
}


convertBtn.addEventListener("click", renderResults);

fetchRatesBtn.addEventListener("click", async () => {
  infoEl.textContent = "Obteniendo tasas reales...";
  try {
    const resp = await fetch(
      "https://api.exchangerate.host/latest?base=USD&symbols=MXN,USD,EUR,GBP,JPY"
    );
    const data = await resp.json();
    converter.rates = data.rates;
    infoEl.textContent = "Tasas actualizadas con éxito.";
    renderResults();
  } catch (e) {
    infoEl.textContent = "Error al obtener tasas reales.";
  }
});


document.addEventListener("DOMContentLoaded", renderResults);
