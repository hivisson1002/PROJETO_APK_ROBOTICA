const projectData = {
  excavator: { name: "Escavadeira", icon: "🏗️", previewPosition: "0 0" },
  harvester: { name: "Colheitadeira", icon: "🚜", previewPosition: "100% 0" },
  transport: { name: "Transportando", icon: "🚚", previewPosition: "0 100%" },
  color: { name: "Disco de Newton", icon: "🎨", previewPosition: "100% 100%" }
};

const levelLabels = {
  1: "passos maiores",
  2: "passos guiados",
  3: "microetapas"
};

const stepsByLevel = {
  1: [
    { title: "Monte a base", text: "Una as duas vigas azuis e coloque os quatro conectores.", parts: [["2 vigas azuis", "#176dcc"], ["4 conectores", "#1b1b1b", true]], stage: 2 },
    { title: "Fixe a coluna", text: "Encaixe a viga branca no centro da base.", parts: [["1 viga branca", "#f4f2dc"], ["2 pinos vermelhos", "#e32e2a", true]], stage: 4 },
    { title: "Monte o braço", text: "Prenda as vigas do braço e a pá azul.", parts: [["2 vigas longas", "#f4f2dc"], ["1 pá azul", "#176dcc"]], stage: 6 },
    { title: "Confira a montagem", text: "Compare com a imagem e verifique se todas as peças estão firmes.", parts: [["Modelo completo", "#ffc619"]], stage: 8 }
  ],
  2: [
    { title: "Una as vigas da base", text: "Alinhe os furos e coloque os dois primeiros conectores.", parts: [["2 vigas azuis", "#176dcc"], ["2 conectores", "#1b1b1b", true]], stage: 2, hint: true },
    { title: "Complete a base", text: "Coloque os outros conectores nas posições destacadas.", parts: [["2 conectores", "#1b1b1b", true], ["4 rodas", "#252525", true]], stage: 3, hint: true },
    { title: "Encaixe a coluna", text: "Posicione a coluna branca no centro e pressione até fixar.", parts: [["1 viga branca", "#f4f2dc"], ["2 pinos vermelhos", "#e32e2a", true]], stage: 4, hint: true },
    { title: "Prenda o braço", text: "Siga a seta e conecte o braço na parte superior da coluna.", parts: [["2 vigas longas", "#f4f2dc"], ["1 eixo", "#333", true]], stage: 6, hint: true },
    { title: "Instale a pá", text: "Encaixe a pá azul na ponta e confira a montagem.", parts: [["1 pá azul", "#176dcc"], ["Modelo completo", "#ffc619"]], stage: 8, hint: true }
  ],
  3: [
    { title: "Pegue uma viga azul", text: "Coloque a primeira viga na horizontal, como na imagem.", parts: [["1 viga azul", "#176dcc"]], stage: 1, hint: true },
    { title: "Coloque o primeiro conector", text: "Insira o conector no furo marcado em vermelho.", parts: [["1 conector", "#1b1b1b", true]], stage: 2, hint: true },
    { title: "Junte a segunda viga", text: "Alinhe a segunda viga e pressione devagar.", parts: [["1 viga azul", "#176dcc"], ["1 conector", "#1b1b1b", true]], stage: 3, hint: true },
    { title: "Monte a coluna", text: "Encaixe primeiro a base da coluna e depois coloque os pinos vermelhos.", parts: [["1 viga branca", "#f4f2dc"], ["2 pinos vermelhos", "#e32e2a", true]], stage: 4, hint: true },
    { title: "Monte o braço em duas partes", text: "Una as duas vigas longas. Depois conecte a pá azul na ponta.", parts: [["2 vigas longas", "#f4f2dc"], ["1 pá azul", "#176dcc"]], stage: 6, hint: true },
    { title: "Faça a verificação final", text: "Veja cada encaixe, gire as rodas e confirme se a pá se movimenta.", parts: [["Modelo completo", "#ffc619"]], stage: 8, hint: true }
  ]
};

const colorAssets = "assets/montagens/o-que-e-cor/nivel-2";
const colorLevel1Assets = "assets/montagens/o-que-e-cor/nivel-1";
const colorLevel3Assets = "assets/montagens/o-que-e-cor/nivel-3";
const colorAssetRevision = "20260903-33";
const colorAsset = (fileName) => `${colorAssets}/otimizadas/${fileName}?v=${colorAssetRevision}`;
const colorLevel1Asset = (fileName) => `${colorLevel1Assets}/${fileName}?v=${colorAssetRevision}`;
const colorLevel3Asset = (fileName) => `${colorLevel3Assets}/${fileName}?v=${colorAssetRevision}`;
const colorStepsWithSizeReference = new Set([1, 2, 3, 5, 6, 12]);

const colorAssemblyStepsLevel2 = [
  {
    title: "Prepare a primeira viga",
    text: "Insira os três pinos azuis nos furos indicados da viga branca.",
    parts: [["3 pinos azuis", "#176dcc", true], ["1 viga branca de 9 furos", "#f4f2dc"]]
  },
  {
    title: "Encaixe a viga curta",
    text: "Pressione a viga branca curta sobre os dois pinos da extremidade.",
    parts: [["1 viga branca curta", "#f4f2dc"]]
  },
  {
    title: "Coloque o eixo vertical",
    text: "Passe o eixo preto pelo furo destacado e coloque o limitador amarelo.",
    parts: [["1 eixo preto longo", "#222222"], ["1 limitador amarelo", "#ffd21c", true]]
  },
  {
    title: "Adicione os conectores",
    text: "Encaixe os três conectores pretos nos furos mostrados pela ilustração.",
    parts: [["3 conectores pretos", "#242424", true]]
  },
  {
    title: "Encaixe a primeira engrenagem",
    text: "Posicione a engrenagem e o eixo na base seguindo a seta.",
    parts: [["1 eixo preto curto", "#222222"], ["1 engrenagem grande", "#aeb4b7", true]]
  },
  {
    title: "Complete o outro lado",
    text: "Encaixe a segunda viga branca curta sobre os pinos azuis.",
    parts: [["1 viga branca curta", "#f4f2dc"]]
  },
  {
    title: "Coloque o último conector",
    text: "Insira o conector preto no furo contornado em vermelho.",
    parts: [["1 conector preto", "#242424", true]]
  },
  {
    title: "Atravesse a viga longa",
    text: "Posicione a viga branca longa sobre a estrutura e pressione nos encaixes destacados.",
    parts: [["1 viga branca longa", "#f4f2dc"]]
  },
  {
    title: "Fixe o limitador",
    text: "Deslize o limitador amarelo pelo eixo vertical até a posição mostrada.",
    parts: [["1 limitador amarelo", "#ffd21c", true]]
  },
  {
    title: "Instale a segunda engrenagem",
    text: "Passe a engrenagem grande pelo eixo e abaixe até o ponto indicado.",
    parts: [["1 engrenagem grande", "#aeb4b7", true]]
  },
  {
    title: "Adicione os espaçadores",
    text: "Coloque os dois espaçadores cinza no eixo central, um de cada vez.",
    parts: [["2 espaçadores cinza", "#aeb4b7", true]]
  },
  {
    title: "Monte os quatro braços",
    text: "Coloque um pino vermelho em cada braço azul e encaixe os quatro braços ao redor do eixo.",
    parts: [["4 braços azuis", "#176dcc"], ["4 pinos vermelhos", "#e32e2a", true]]
  },
  {
    title: "Encaixe na unidade",
    text: "Alinhe a estrutura com os furos superiores da unidade laranja e pressione com cuidado.",
    parts: [["1 unidade principal", "#dc8c50"]]
  },
  {
    title: "Conecte o módulo branco",
    text: "Fixe o módulo branco na lateral e organize o cabo como mostra a imagem.",
    parts: [["1 módulo branco com cabo", "#f4f2dc"]]
  },
  {
    title: "Instale o motor",
    text: "Posicione o motor cinza e o conector na lateral. Confira os cabos antes de concluir.",
    parts: [["1 motor cinza", "#777d80"], ["1 conector cinza", "#555b5e"]]
  }
].map((step, index) => {
  const number = String(index + 1).padStart(2, "0");
  return {
    ...step,
    partsImage: colorAsset(`passo-${number}-pecas.png`),
    sizeImage: colorStepsWithSizeReference.has(index + 1)
      ? colorAsset(`passo-${number}-tamanho.png`)
      : "",
    image: colorAsset(`passo-${number}-montagem.png`),
    imageAlt: `Ilustração da montagem Disco de Newton no passo ${index + 1}`
  };
});

const colorStepsLevel2 = [
  {
    title: "Conheça a montagem pronta",
    text: "Observe como a montagem ficará antes de começar.",
    parts: [],
    image: colorAsset("pre-passo-montagem-pronta.png"),
    imageAlt: "Modelo final da montagem Disco de Newton",
    isPreview: true
  },
  {
    title: "Separe todas as peças",
    text: "Confira todas as peças que serão utilizadas antes de iniciar a montagem.",
    parts: [],
    image: colorAsset("inventario-completo-transparente.png"),
    imageAlt: "Todas as peças utilizadas na montagem Disco de Newton",
    isPreparation: true
  },
  ...colorAssemblyStepsLevel2
];

const colorStepsLevel1 = [
  { ...colorStepsLevel2[0] },
  ...colorAssemblyStepsLevel2.slice(0, 12),
  {
    ...colorAssemblyStepsLevel2[14],
    title: "Finalize a montagem",
    text: "Encaixe a estrutura na unidade e conecte o módulo e o motor.",
    parts: [],
    partsImage: colorLevel1Asset("passo-13-pecas-finais.png"),
    sizeImage: "",
    image: colorAsset("passo-15-montagem.png"),
    imageAlt: "Montagem final do Disco de Newton com a unidade, o módulo e o motor"
  }
];

const colorStepsLevel3 = [
  { ...colorStepsLevel2[0] },
  { ...colorStepsLevel2[1] },
  ...colorAssemblyStepsLevel2.slice(0, 3),
  {
    title: "Monte o eixo da engrenagem",
    text: "Passe o eixo preto pelo centro da engrenagem, seguindo a ordem 1 e 2.",
    parts: [],
    sizeImage: colorAsset("passo-05-tamanho.png"),
    image: colorLevel3Asset("passo-04-monte-eixo-engrenagem.png"),
    imageAlt: "Microetapa para encaixar o eixo preto no centro da engrenagem",
    isMicroStep: true
  },
  colorAssemblyStepsLevel2[3],
  {
    ...colorAssemblyStepsLevel2[4],
    title: "Encaixe o conjunto da engrenagem",
    text: "Encaixe o conjunto preparado e coloque a peça cinza mostrada acima.",
    parts: [],
    partsImage: colorLevel3Asset("passo-06-peca-encaixe.png"),
    sizeImage: ""
  },
  ...colorAssemblyStepsLevel2.slice(5, 11),
  {
    title: "Prepare os quatro braços",
    text: "Coloque um pino vermelho em cada braço azul, seguindo a ordem 1 e 2.",
    parts: [],
    partsImage: colorAsset("passo-12-pecas.png"),
    sizeImage: colorAsset("passo-12-tamanho.png"),
    image: colorLevel3Asset("passo-13-prepare-quatro-bracos.png"),
    imageAlt: "Microetapa para colocar um pino vermelho em cada braço azul",
    isMicroStep: true
  },
  {
    ...colorAssemblyStepsLevel2[11],
    title: "Encaixe os quatro braços",
    text: "Encaixe os quatro braços preparados ao redor do eixo central.",
    parts: [],
    partsImage: "",
    sizeImage: "",
    image: colorLevel3Asset("passo-14-encaixe-quatro-bracos.png"),
    imageAlt: "Encaixe dos quatro braços azuis ao redor do eixo central"
  },
  ...colorAssemblyStepsLevel2.slice(12)
];

function getCurrentSteps() {
  if (state.project === "color" && state.level === 1) return colorStepsLevel1;
  if (state.project === "color" && state.level === 2) return colorStepsLevel2;
  if (state.project === "color" && state.level === 3) return colorStepsLevel3;
  return stepsByLevel[state.level];
}

const state = {
  screen: "home",
  year: 3,
  project: "excavator",
  level: 1,
  step: 0,
  sound: true
};

const screens = [...document.querySelectorAll(".screen")];
const announcement = document.querySelector("#screen-announcement");

function showScreen(name) {
  const current = document.querySelector(`.screen[data-screen="${state.screen}"]`);
  const next = document.querySelector(`.screen[data-screen="${name}"]`);
  if (!next || current === next) return;

  if (current) {
    current.classList.remove("active");
    window.setTimeout(() => { current.hidden = true; }, 180);
  }

  next.hidden = false;
  requestAnimationFrame(() => next.classList.add("active"));
  state.screen = name;

  const heading = next.querySelector("h1");
  announcement.textContent = heading ? `Tela: ${heading.textContent}` : "Nova tela";
  window.setTimeout(() => {
    const focusTarget = next.querySelector("button:not([disabled])");
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }, 230);
}

function setProject(projectKey) {
  state.project = projectKey;
  const project = projectData[projectKey];
  document.querySelector("#levels-title").textContent = project.name;
  document.querySelector("#guide-title").textContent = project.name;
  document.querySelector("#complete-project").textContent = project.name;
  const preview = document.querySelector("#project-preview");
  if (preview) {
    preview.style.backgroundPosition = project.previewPosition;
    preview.setAttribute("aria-label", `Modelo da montagem ${project.name}`);
  }

  document.querySelectorAll(".level-button").forEach((button) => {
    const isAvailable = projectKey !== "color" || ["1", "2", "3"].includes(button.dataset.level);
    button.disabled = !isAvailable;
    button.classList.toggle("unavailable", !isAvailable);
    button.title = isAvailable ? "" : "Nível ainda não preparado para esta montagem";
  });
  showScreen("levels");
}

function startGuide(level) {
  state.level = Number(level);
  if (state.project === "color" && ![1, 2, 3].includes(state.level)) return;
  state.step = 0;
  document.querySelector(".guide-screen").classList.toggle("level-3-guide", state.level === 3);
  document.querySelector("#guide-level").textContent = `Nível ${state.level} · ${levelLabels[state.level]}`;
  const levelSymbol = document.querySelector("#guide-level-symbol");
  levelSymbol.hidden = false;
  levelSymbol.textContent = "🧩".repeat(state.level);
  levelSymbol.className = `guide-level-symbol level-${state.level}`;
  document.querySelector(".guide-levels-button").setAttribute("aria-label", `Voltar para a escolha dos níveis. Nível ${state.level} selecionado`);
  renderStep();
  showScreen("guide");
}

function renderParts(step) {
  const target = document.querySelector("#parts-list");
  const panel = target.closest(".parts-panel");
  const parts = step.parts || [];
  const hasVisualReference = Boolean(step.partsImage || step.sizeImage);
  const hasParts = hasVisualReference || parts.length > 0;
  const referenceImages = [
    step.partsImage
      ? `<img class="parts-reference" src="${step.partsImage}" alt="Peças necessárias para esta etapa">`
      : "",
    step.sizeImage
      ? `<img class="size-reference" src="${step.sizeImage}" alt="Referência visual do tamanho da peça">`
      : ""
  ].join("");
  panel.hidden = !hasParts;
  target.classList.toggle("has-reference", hasVisualReference);
  target.classList.toggle("has-size-reference", Boolean(step.sizeImage));
  panel.classList.toggle("has-reference", hasVisualReference);
  const visualParts = step.partsImage ? "" : parts.map(([label, color, round]) => {
    const quantity = label.match(/^\d+/)?.[0] || "";
    return `
    <div class="part-chip" role="img" aria-label="${label}">
      <span class="piece-swatch ${round ? "piece-round" : ""}" style="--piece-color:${color}" aria-hidden="true"></span>
      ${quantity ? `<span class="part-count" aria-hidden="true">${quantity}×</span>` : ""}
    </div>`;
  }).join("");
  target.innerHTML = referenceImages + visualParts;
}

function beam(x, y, width, color, classes = "") {
  const holes = [];
  for (let i = 14; i < width - 8; i += 20) {
    holes.push(`<circle cx="${x + i}" cy="${y + 10}" r="4" fill="#fff4bf" stroke="#15202d" stroke-width="1.5"/>`);
  }
  return `<g class="${classes}"><rect x="${x}" y="${y}" width="${width}" height="20" rx="8" fill="${color}" stroke="#17212b" stroke-width="3"/>${holes.join("")}</g>`;
}

function assemblySvg(stage, hint, project) {
  const isNew = (value) => stage === value ? "new-part" : "";
  const visible = (value) => stage >= value ? "" : "display:none";
  const target = hint ? `<g class="target-ring" style="transform-origin:360px 113px"><circle cx="360" cy="113" r="25" fill="none" stroke="#e5332f" stroke-width="7" stroke-dasharray="10 7"/><path d="M360 55v25" stroke="#e5332f" stroke-width="7" marker-end="url(#arrow)"/></g>` : "";
  const projectIcon = projectData[project].icon;

  return `<svg viewBox="0 0 640 270" role="img" aria-label="Montagem ilustrada em blocos">
    <defs>
      <filter id="shadow"><feDropShadow dx="0" dy="6" stdDeviation="2" flood-opacity=".2"/></filter>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#e5332f"/></marker>
    </defs>
    <ellipse cx="320" cy="244" rx="220" ry="15" fill="rgba(55,42,0,.13)"/>
    <g filter="url(#shadow)">
      <g style="${visible(1)}" class="${isNew(1)}">${beam(190,195,180,"#176dcc")} </g>
      <g style="${visible(2)}" class="${isNew(2)}">${beam(290,213,180,"#176dcc")}<circle cx="355" cy="210" r="10" fill="#e5332f" stroke="#17212b" stroke-width="3"/></g>
      <g style="${visible(3)}" class="${isNew(3)}">
        <circle cx="230" cy="230" r="27" fill="#222" stroke="#111" stroke-width="5"/><circle cx="230" cy="230" r="10" fill="#aaa"/>
        <circle cx="300" cy="238" r="27" fill="#222" stroke="#111" stroke-width="5"/><circle cx="300" cy="238" r="10" fill="#aaa"/>
        <circle cx="380" cy="238" r="27" fill="#222" stroke="#111" stroke-width="5"/><circle cx="380" cy="238" r="10" fill="#aaa"/>
        <circle cx="450" cy="230" r="27" fill="#222" stroke="#111" stroke-width="5"/><circle cx="450" cy="230" r="10" fill="#aaa"/>
      </g>
      <g style="${visible(4)}" class="${isNew(4)}">${beam(315,93,150,"#f5f0d4")}<rect x="340" y="105" width="22" height="105" rx="7" fill="#f5f0d4" stroke="#17212b" stroke-width="3"/><circle cx="351" cy="127" r="4" fill="#786e57"/><circle cx="351" cy="151" r="4" fill="#786e57"/></g>
      <g style="${visible(5)}" class="${isNew(5)}">${beam(165,62,215,"#f5f0d4")}<circle cx="350" cy="103" r="10" fill="#e5332f" stroke="#17212b" stroke-width="3"/></g>
      <g style="${visible(6)}" class="${isNew(6)}"><path d="M185 65 L120 98 L130 116 L200 83 Z" fill="#176dcc" stroke="#17212b" stroke-width="4"/><path d="M130 110 L88 138 L120 170 L154 130 Z" fill="#176dcc" stroke="#17212b" stroke-width="4"/></g>
      <g style="${visible(7)}" class="${isNew(7)}"><rect x="270" y="170" width="40" height="32" rx="5" fill="#e5332f" stroke="#17212b" stroke-width="3"/><rect x="400" y="175" width="60" height="22" rx="5" fill="#176dcc" stroke="#17212b" stroke-width="3"/></g>
      <g style="${visible(8)}" class="${isNew(8)}"><circle cx="505" cy="70" r="34" fill="#ffc619" stroke="#17212b" stroke-width="4"/><text x="505" y="81" text-anchor="middle" font-size="34">${projectIcon}</text></g>
    </g>
    ${target}
  </svg>`;
}

function renderStep() {
  const steps = getCurrentSteps();
  const step = steps[state.step];
  const isPreview = Boolean(step.isPreview);
  const isPreparation = Boolean(step.isPreparation);
  const isIntro = isPreview || isPreparation;
  const isAssemblyStep = (item) => !item.isPreview && !item.isPreparation;
  const assemblyTotal = steps.filter(isAssemblyStep).length;
  const current = steps.slice(0, state.step + 1).filter(isAssemblyStep).length;
  const percent = isIntro ? 0 : Math.round((current / assemblyTotal) * 100);

  document.querySelector("#step-badge").textContent = isPreview ? "PRÉ-PASSO" : isPreparation ? "PEÇAS" : `PASSO ${current}`;
  const instructionTitle = document.querySelector("#instruction-title");
  instructionTitle.textContent = step.title;
  instructionTitle.hidden = state.level === 1;
  document.querySelector("#instruction-text").textContent = step.text;
  const stage = document.querySelector("#assembly-stage");
  stage.classList.toggle("preview-stage", isPreview);
  stage.classList.toggle("inventory-stage", isPreparation);
  stage.classList.toggle("micro-stage", Boolean(step.isMicroStep));
  if (step.image) {
    stage.classList.add("reference-stage");
    stage.style.removeProperty("background-image");
    stage.setAttribute("aria-label", step.imageAlt);
    stage.innerHTML = `<img class="assembly-reference-image" src="${step.image}" alt="" draggable="false">`;
  } else {
    stage.classList.remove("reference-stage");
    stage.style.removeProperty("background-image");
    stage.setAttribute("aria-label", `Ilustração do passo ${current || 1}`);
    stage.innerHTML = assemblySvg(step.stage, step.hint && state.level > 1, state.project);
  }
  document.querySelector("#visual-hint").hidden = true;
  renderParts(step);

  const previous = document.querySelector("#previous-step");
  const hidePrevious = isPreview;
  previous.disabled = hidePrevious;
  previous.hidden = hidePrevious;
  const next = document.querySelector("#next-step");
  const isLastStep = !isIntro && current === assemblyTotal;
  next.setAttribute("aria-label", isLastStep ? "Concluir montagem" : "Ir para o próximo passo");
  document.querySelector("#progress-text").textContent = isPreview
    ? "CONHEÇA A MONTAGEM"
    : isPreparation
      ? "SEPARE AS PEÇAS"
      : `PASSO ${current} DE ${assemblyTotal}`;
  document.querySelector("#progress-percent").textContent = `${percent}%`;
  document.querySelector("#progress-fill").style.width = `${percent}%`;
  const progress = document.querySelector(".progress-track");
  progress.setAttribute("aria-valuenow", percent);
  progress.setAttribute("aria-valuetext", isPreview
    ? "Conheça a montagem"
    : isPreparation
      ? "Separe todas as peças"
      : `${current} de ${assemblyTotal} etapas`);
}

function playPositiveSound() {
  if (!state.sound) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.055, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.25);
    gain.connect(context.destination);
    [523.25, 659.25].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      oscillator.start(context.currentTime + index * 0.08);
      oscillator.stop(context.currentTime + 0.25);
    });
  } catch (_) {
    // O protótipo continua funcional caso o navegador bloqueie áudio.
  }
}

function celebrateStep() {
  const reward = document.querySelector("#reward");
  reward.classList.remove("show");
  void reward.offsetWidth;
  reward.classList.add("show");
  playPositiveSound();
}

document.addEventListener("click", (event) => {
  const goButton = event.target.closest("[data-go]");
  if (goButton) {
    showScreen(goButton.dataset.go);
    return;
  }

  const yearButton = event.target.closest("[data-year]");
  if (yearButton) {
    state.year = Number(yearButton.dataset.year);
    document.querySelector("#projects-title").textContent = `Montagens ${state.year}º ano`;
    showScreen("projects");
    return;
  }

  const projectButton = event.target.closest("[data-project]");
  if (projectButton) {
    setProject(projectButton.dataset.project);
    return;
  }

  const levelButton = event.target.closest("[data-level]");
  if (levelButton) startGuide(levelButton.dataset.level);
});

document.querySelector("#next-step").addEventListener("click", () => {
  const steps = getCurrentSteps();
  if (state.step < steps.length - 1) {
    const completedStep = steps[state.step];
    state.step += 1;
    if (!completedStep.isPreview && !completedStep.isPreparation) celebrateStep();
    renderStep();
  } else {
    playPositiveSound();
    showScreen("complete");
  }
});

document.querySelector("#previous-step").addEventListener("click", () => {
  if (state.step > 0) {
    state.step -= 1;
    renderStep();
  }
});

document.querySelector("#sound-toggle").addEventListener("click", (event) => {
  state.sound = !state.sound;
  event.currentTarget.textContent = state.sound ? "🔊" : "🔇";
  event.currentTarget.setAttribute("aria-pressed", String(state.sound));
  event.currentTarget.setAttribute("aria-label", state.sound ? "Desativar sons" : "Ativar sons");
  if (state.sound) playPositiveSound();
});

document.querySelector("#restart-guide").addEventListener("click", () => {
  state.step = 0;
  renderStep();
  showScreen("guide");
});

document.addEventListener("keydown", (event) => {
  if (state.screen !== "guide") return;
  if (event.key === "ArrowRight") document.querySelector("#next-step").click();
  if (event.key === "ArrowLeft" && !document.querySelector("#previous-step").disabled) document.querySelector("#previous-step").click();
});

screens.forEach((screen) => {
  if (!screen.classList.contains("active")) screen.hidden = true;
});
