// The atlas. Choosing a point shows its description and lights up its connections.
export default function (el) {
  const map = el.querySelector(".map"), why = el.querySelector(".why"), places = [...el.querySelectorAll(".places-list > section")];
  const ways = [...map.querySelectorAll(".ways path")], points = new Map([...map.querySelectorAll("[data-id]")].map(a => [a.dataset.id, a]));
  const reason = (a, b) => [...document.getElementById(a).querySelectorAll(".reasons li")].find(li => li.querySelector("a").hash === `#${b}`).childNodes[1].textContent.trim();
  const name = id => document.getElementById(`t-${id}`).textContent;
  ways.forEach(p => { // a wide invisible copy makes the thin line easy to hit
    const wide = p.cloneNode(); wide.setAttribute("class", "reach"); p.parentNode.append(wide);
    wide.addEventListener("pointerenter", () => { p.classList.add("lit"); why.innerHTML = `<b>${name(p.dataset.a)} and ${name(p.dataset.b).toLowerCase()}.</b> ${reason(p.dataset.a, p.dataset.b)}`; });
    wide.addEventListener("pointerleave", () => p.classList.remove("lit"));
  });
  function show(id, move) {
    if (!points.has(id)) id = "inverse-problems";
    const near = new Set([id]);
    ways.forEach(p => { const on = p.dataset.a === id || p.dataset.b === id; p.classList.toggle("on", on); if (on) near.add(p.dataset.a).add(p.dataset.b); });
    points.forEach((a, k) => { a.classList.toggle("near", near.has(k)); k === id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    places.forEach(s => { s.hidden = s.id !== id; });
    const sheet = map.parentElement, at = points.get(id).querySelector("circle").getBoundingClientRect(), edge = sheet.getBoundingClientRect();
    if (sheet.scrollWidth > sheet.clientWidth) sheet.scrollLeft += at.left - edge.left - edge.width / 2;
    if (move && innerWidth < 1000) document.getElementById(id).scrollIntoView({ block: "start" });
  }
  el.classList.add("live");
  addEventListener("hashchange", () => show(location.hash.slice(1), true));
  show(location.hash.slice(1));
}
