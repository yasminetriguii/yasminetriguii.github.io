// Slide along the years and see which roles were going on at the time. The axis runs from January 2024 to April 2030.
const START = 2024, MONTHS = 76, names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export default function (box) {
  const input = box.querySelector("input"), rows = [...document.querySelectorAll(".scale li")];
  const draw = () => {
    const at = +input.value, m = Math.min(MONTHS - 1, Math.floor(at / 100 * MONTHS)), on = [];
    rows.forEach(li => {
      const s = li.querySelector(".bar").style, open = at >= +s.getPropertyValue("--from") && at < +s.getPropertyValue("--to") + .01;
      li.classList.toggle("dim", !open);
      if (open) on.push(li.querySelector(".what").textContent + (li.className.includes("k-next") ? " (incoming, dates not fixed)" : ""));
    });
    box.querySelector("output").value = `${names[m % 12]} ${START + Math.floor(m / 12)}`;
    box.querySelector("p").textContent = on.length ? on.join(". ") + "." : "Nothing on this page.";
    box.parentElement.style.setProperty("--now", at);
  };
  box.hidden = false;
  input.addEventListener("input", draw);
  draw();
}
