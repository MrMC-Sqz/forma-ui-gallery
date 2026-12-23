const $ = (id) => document.getElementById(id);
const plans = { USD: "$49.00", EUR: "€45.00", GBP: "£39.00" };
let revenue = 47928;
function updatePrice() {
  const price = plans[$("currency").value];
  $("price").textContent = price;
  $("pay").textContent = "Pay " + price;
}
$("currency").onchange = updatePrice;
for (const method of ["wallet", "card"]) {
  $(method).onclick = () => {
    for (const option of ["wallet", "card"]) {
      $(option).setAttribute("aria-pressed", method === option);
      $(option + "Info").hidden = method !== option;
    }
  };
}
$("pay").onclick = () => {
  $("order").hidden = true;
  $("receipt").hidden = false;
  $("currency").disabled = true;
  revenue += 49;
  $("revenue").textContent = revenue.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
  const method = document.querySelector(".methods [aria-pressed=true]").textContent.trim();
  $("receipt").querySelector("p").textContent =
    "Test · " + $("price").textContent + " via " + method;
  $("again").focus({ preventScroll: true });
};
function reopen() {
  $("receipt").hidden = true;
  $("currency").disabled = false;
  $("order").hidden = false;
  $("currency").focus({ preventScroll: true });
}
$("again").onclick = reopen;
const titles = { overview: "Prism Checkout 2.0", docs: "Quick start", rates: "Test pricing" };
document.querySelectorAll("[data-info]").forEach((button) => {
  button.onclick = () => {
    const name = button.dataset.info;
    $("infoTitle").textContent = titles[name];
    $("bodyText").replaceChildren($(name).content.cloneNode(true));
    $("info").showModal();
  };
});
$("close").onclick = () => $("info").close();
document.querySelectorAll(".launch").forEach((button) => {
  button.onclick = () => {
    $("info").close();
    reopen();
    $("checkout").scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "center",
    });
  };
});
