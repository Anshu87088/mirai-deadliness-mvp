// 3D tilt for cards marked data-tilt. It follows the pointer, and is off on touch screens and for reduced motion.
const fine = window.matchMedia("(pointer: fine)").matches;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LIMIT_DEG = 6;

function setTilt(card, rx, ry) {
  card.style.setProperty("--rx", `${rx}deg`);
  card.style.setProperty("--ry", `${ry}deg`);
}

if (fine && !calm) {
  document.addEventListener("pointermove", (event) => {
    const card = event.target.closest?.("[data-tilt]");
    if (!card) return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    setTilt(card, (-y * LIMIT_DEG).toFixed(2), (x * LIMIT_DEG).toFixed(2));
  });
  document.addEventListener("pointerout", (event) => {
    const card = event.target.closest?.("[data-tilt]");
    if (card && !card.contains(event.relatedTarget)) {
      setTilt(card, 0, 0);
    }
  });
}
