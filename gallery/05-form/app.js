const $ = (id) => document.getElementById(id);
const stage = document.querySelector(".studio");
const finishes = Array.from(document.querySelectorAll(".swatches button"));
const bag = new Map();

finishes.forEach((swatch, index) => {
  swatch.onclick = () => {
    stage.dataset.finish = swatch.dataset.finish;
    $("label").textContent = swatch.getAttribute("aria-label");
    $("number").textContent = "0" + (index + 1) + "  /  03";
    finishes.forEach((button) => button.setAttribute("aria-pressed", button === swatch));
  };
});
$("switch").onclick = () => {
  const on = stage.classList.toggle("on");
  $("switch").setAttribute("aria-pressed", on);
  $("switch").querySelector("span").textContent = on ? "Turn off" : "Turn on";
};

function drawBag() {
  const total = [...bag.values()].reduce((sum, qty) => sum + qty, 0);
  $("count").textContent = total;
  $("title").textContent = "Your bag";
  $("contents").replaceChildren();
  for (const [finish, qty] of bag) {
    const name = finishes.find((item) => item.dataset.finish === finish).getAttribute("aria-label");
    const line = document.createElement("div");
    line.className = "line";
    line.innerHTML =
      '<span class="sample"></span><div>Onda 01<small></small></div><div class="qty"><button>−</button><span></span><button>+</button></div>';
    line.querySelector("small").textContent = name;
    line.querySelector(".sample").dataset.finish = finish;
    line.querySelector(".qty span").textContent = qty;
    line.querySelectorAll("button").forEach((button, index) => {
      button.setAttribute("aria-label", (index ? "Add " : "Remove ") + name);
      button.onclick = () => {
        change(finish, index ? 1 : -1);
        const next = document.querySelector(
          '[aria-label="' + button.getAttribute("aria-label") + '"]',
        );
        (next || $("back")).focus();
      };
    });
    $("contents").append(line);
  }
  const note = document.createElement("p");
  note.textContent = total ? "Subtotal €" + total * 295 + " · Demo only" : "Your bag is empty.";
  $("contents").append(note);
  if (!$("drawer").open) $("drawer").showModal();
}
function change(finish, amount) {
  const qty = (bag.get(finish) || 0) + amount;
  if (qty > 0) bag.set(finish, qty);
  else bag.delete(finish);
  drawBag();
}
$("bag").onclick = drawBag;
$("add").onclick = () => change(stage.dataset.finish, 1);
$("about").onclick = () => {
  $("title").textContent = "Studio notes";
  $("contents").replaceChildren($("note").content.cloneNode(true));
  $("drawer").showModal();
};
$("close").onclick = $("back").onclick = () => $("drawer").close();
