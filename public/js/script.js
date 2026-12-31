// Bootstrap Form Validation
(() => {
  "use strict";

  const forms = document.querySelectorAll(".needs-validation");

  Array.from(forms).forEach((form) => {
    form.addEventListener("submit", (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }

      form.classList.add("was-validated");
    });
  });
})();

// Toggle estimated tax-inclusive listing prices without changing stored prices.
(() => {
  const taxSwitch = document.querySelector("#tax-display-switch");
  if (!taxSwitch) return;

  const taxRate = Number(taxSwitch.dataset.taxRate) || 0;
  const priceItems = document.querySelectorAll("[data-base-price]");
  const formatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  });

  taxSwitch.addEventListener("change", () => {
    for (const item of priceItems) {
      const basePrice = Number(item.dataset.basePrice);
      const amount = item.querySelector(".price-amount");
      const suffix = item.querySelector(".price-suffix");
      if (!Number.isFinite(basePrice) || !amount || !suffix) continue;

      const displayedPrice = taxSwitch.checked
        ? Math.round(basePrice * (1 + taxRate))
        : basePrice;

      amount.textContent = `₹${formatter.format(displayedPrice)}`;
      suffix.textContent = taxSwitch.checked
        ? " / night (estimated total incl. taxes)"
        : " / night";
    }
  });
})();

// Preview an optional listing image replacement before upload.
(() => {
  const input = document.querySelector("[data-image-preview]");
  const preview = document.querySelector("[data-image-preview-target]");

  if (!input || !preview) return;

  let previewUrl;

  input.addEventListener("change", () => {
    const [file] = input.files;

    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);

    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    preview.alt = `Selected replacement image: ${file.name}`;
  });

  window.addEventListener("pagehide", () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, { once: true });
})();
