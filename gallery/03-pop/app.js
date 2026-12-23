const dialog = document.querySelector("dialog");
const get = (id) => document.getElementById(id);
const titles = { people: "Lineup", events: "Schedule", tickets: "Tickets", pass: "Your preview" };
let count = 1;
function update(n) {
  count = Math.min(4, Math.max(1, n));
  get("minus").disabled = count === 1;
  get("plus").disabled = count === 4;
  get("amount").value = count;
  get("total").textContent = "¥" + count * 129;
  get("count").textContent = count + (count === 1 ? " day pass" : " day passes");
}
update(count);
get("minus").onclick = () => update(count - 1);
get("plus").onclick = () => update(count + 1);
document.querySelectorAll("[data-show]").forEach((button) => {
  button.onclick = () => {
    const id = button.dataset.show;
    get("heading").textContent = titles[id];
    dialog.querySelectorAll("section").forEach((s) => {
      s.hidden = s.id !== id;
    });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector(".close").focus();
  };
});
dialog.querySelector(".close").onclick = () => dialog.close();
