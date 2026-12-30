// The contents list on the first screen: pointing at a project shows its figure above the list.
export default function (front) {
  if (!front || !matchMedia("(hover: hover) and (min-width: 62rem)").matches) return;
  const img = front.querySelector(".cover img"), links = [...front.querySelectorAll(".toc a")];
  let timer;
  front.addEventListener("pointerenter", () => links.forEach(a => { new Image().src = a.dataset.plateSrc; }), { once: true });
  const show = src => {
    clearTimeout(timer);
    if (img.getAttribute("src") === src) return img.classList.remove("swap");
    img.classList.add("swap");
    timer = setTimeout(() => { img.src = src; img.decode().catch(() => {}).then(() => img.classList.remove("swap")); }, 150);
  };
  links.forEach(a => ["pointerenter", "focus"].forEach(t => a.addEventListener(t, () => show(a.dataset.plateSrc))));
}
