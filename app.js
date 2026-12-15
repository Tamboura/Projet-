const form = document.getElementById("content-form");
const typeButtons = [...document.querySelectorAll(".type-card")];
const modeButtons = [...document.querySelectorAll(".mode-btn")];
const modeHint = document.getElementById("mode-hint");
const generateButton = document.getElementById("generate-btn");
const resultCard = document.getElementById("result-card");
const result = document.getElementById("result");
let selectedType = "post";
let selectedMode = "guided";

const typeNames = {post:"publication pour les réseaux sociaux",video:"script de vidéo courte",ad:"publicité persuasive"};
typeButtons.forEach(button => button.addEventListener("click", () => {
  typeButtons.forEach(item => item.classList.toggle("active", item === button));
  selectedType = button.dataset.type;
}));
modeButtons.forEach(button => button.addEventListener("click", () => {
  modeButtons.forEach(item => item.classList.toggle("active", item === button));
  selectedMode = button.dataset.mode;
  modeHint.textContent = selectedMode === "guided"
    ? "Le mode guidé structure le résultat avec une accroche, un message et un appel à l'action."
    : "Le mode libre laisse l'IA choisir la meilleure structure et le style de rédaction.";
}));

form.addEventListener("submit", async event => {
  event.preventDefault();
  const payload = {
    type: selectedType,
    mode: selectedMode,
    topic: document.getElementById("topic").value.trim(),
    platform: document.getElementById("platform").value,
    tone: document.getElementById("tone").value,
    audience: document.getElementById("audience").value.trim()
  };
  if (!payload.topic) return;
  generateButton.disabled = true;
  generateButton.innerHTML = "✦ Génération en cours…";
  resultCard.hidden = false;
  result.textContent = "ContentFlow AI prépare ton contenu…";
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "La génération a échoué.");
    result.textContent = data.content;
    resultCard.scrollIntoView({behavior:"smooth",block:"start"});
  } catch (error) {
    result.textContent = error.message || "Une erreur est survenue.";
  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML = '<span>✦</span> Générer mon contenu <span class="arrow">→</span>';
  }
});
document.getElementById("copy-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(result.textContent);
    document.getElementById("copy-btn").textContent = "Copié ✓";
    setTimeout(() => document.getElementById("copy-btn").textContent = "Copier", 1600);
  } catch { document.getElementById("copy-btn").textContent = "Copie impossible"; }
});
document.getElementById("again-btn").addEventListener("click", () => {
  document.getElementById("topic").focus();
  window.scrollTo({top:0,behavior:"smooth"});
});
