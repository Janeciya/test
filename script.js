const form = document.querySelector("#purchaseForm");
const rows = document.querySelector("#purchaseRows");
const emptyState = document.querySelector("#emptyState");
const clearListButton = document.querySelector("#clearList");
const freeShippingCheckbox = document.querySelector("#freeShipping");
const shippingInput = document.querySelector("#shippingFee");

const totals = {
  subtotal: document.querySelector("#subtotal"),
  shipping: document.querySelector("#shippingTotal"),
  tax: document.querySelector("#taxTotal"),
  final: document.querySelector("#finalTotal"),
  grand: document.querySelector("#grandTotal"),
};

let purchases = [];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function numericValue(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatMoney(value) {
  return currency.format(value);
}

function calculatePurchaseTotal(purchase) {
  const shipping = purchase.freeShipping ? 0 : purchase.shipping;
  return purchase.price + shipping + purchase.tax;
}

function calculateTotals() {
  return purchases.reduce(
    (result, purchase) => {
      result.subtotal += purchase.price;
      result.shipping += purchase.freeShipping ? 0 : purchase.shipping;
      result.tax += purchase.tax;
      result.final += calculatePurchaseTotal(purchase);
      return result;
    },
    { subtotal: 0, shipping: 0, tax: 0, final: 0 }
  );
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderImage(purchase) {
  const safeName = escapeHtml(purchase.name);

  if (!purchase.imageUrl) {
    return `<span class="placeholder-image" aria-label="${safeName} 無圖片">圖</span>`;
  }

  return `<img src="${escapeHtml(purchase.imageUrl)}" alt="${safeName}" loading="lazy" />`;
}

function renderRows() {
  rows.innerHTML = purchases
    .map((purchase) => {
      const shipping = purchase.freeShipping ? 0 : purchase.shipping;
      const badgeClass = purchase.freeShipping ? "badge" : "badge not-free";
      const badgeText = purchase.freeShipping ? "包郵" : "不包郵";
      const safeDate = escapeHtml(purchase.date);
      const safeName = escapeHtml(purchase.name);

      return `
        <tr>
          <td>${safeDate}</td>
          <td>${renderImage(purchase)}</td>
          <td>${safeName}</td>
          <td>${formatMoney(purchase.price)}</td>
          <td>${formatMoney(shipping)}</td>
          <td><span class="${badgeClass}">${badgeText}</span></td>
          <td>${formatMoney(purchase.tax)}</td>
          <td><strong>${formatMoney(calculatePurchaseTotal(purchase))}</strong></td>
          <td><button class="delete-button" type="button" data-id="${purchase.id}">刪除</button></td>
        </tr>
      `;
    })
    .join("");

  emptyState.hidden = purchases.length > 0;
}

function renderTotals() {
  const summary = calculateTotals();
  totals.subtotal.textContent = formatMoney(summary.subtotal);
  totals.shipping.textContent = formatMoney(summary.shipping);
  totals.tax.textContent = formatMoney(summary.tax);
  totals.final.textContent = formatMoney(summary.final);
  totals.grand.textContent = formatMoney(summary.final);
}

function render() {
  renderRows();
  renderTotals();
}

freeShippingCheckbox.addEventListener("change", () => {
  shippingInput.disabled = freeShippingCheckbox.checked;
  if (freeShippingCheckbox.checked) {
    shippingInput.value = "0";
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const purchase = {
    id: crypto.randomUUID(),
    date: document.querySelector("#purchaseDate").value,
    name: document.querySelector("#productName").value.trim(),
    imageUrl: document.querySelector("#imageUrl").value.trim(),
    price: numericValue(document.querySelector("#itemPrice").value),
    shipping: numericValue(shippingInput.value),
    tax: numericValue(document.querySelector("#taxFee").value),
    freeShipping: freeShippingCheckbox.checked,
  };

  purchases = [...purchases, purchase];
  form.reset();
  shippingInput.disabled = false;
  render();
});

rows.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");
  if (!deleteButton) return;

  purchases = purchases.filter((purchase) => purchase.id !== deleteButton.dataset.id);
  render();
});

clearListButton.addEventListener("click", () => {
  purchases = [];
  render();
});

render();
