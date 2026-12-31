// Starts the experiment that the page asks for. Each one is loaded only where it is used.
export default root => root.querySelectorAll("[data-lab]").forEach(async el => (await import(`./${el.dataset.lab}.js`)).default(el));
