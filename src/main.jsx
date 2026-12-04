import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const STORAGE_KEY = "lilium-garden-v2";
const phraseOpenings = [
  "Que este instante", "Talvez hoje", "Mesmo devagar", "Em algum lugar", "Quando o silêncio chega",
  "Há uma beleza", "Que a vida", "Às vezes, basta", "Entre tantas coisas", "Até a luz mais suave",
  "O tempo ensina", "Neste pequeno espaço", "Que nunca falte", "Toda manhã", "Mesmo nos dias nublados",
  "Há caminhos", "Uma delicadeza", "O mundo parece", "Deixe que a calma", "Algumas coisas"
];
const phraseMiddles = [
  "encontre um lugar tranquilo", "floresça no seu próprio tempo", "traga leveza aos pensamentos",
  "lembre você do que importa", "transforme o comum em especial", "abra espaço para a esperança",
  "ensine a olhar com carinho", "seja gentil com seus passos", "guarde um pouco de luz",
  "faça morada nas pequenas coisas", "cresça sem precisar fazer barulho", "renove aquilo que parecia distante",
  "acompanhe você pelo caminho", "deixe o coração respirar", "revele uma beleza inesperada",
  "seja motivo para uma pausa", "ilumine até os cantos esquecidos", "mostre que ainda há descobertas",
  "traga paz sem pedir explicações", "faça o instante valer a pena"
];
const phraseEndings = [
  "— sem pressa alguma.", "— como um lírio depois da chuva.", "— e permaneça um pouco.",
  "— no seu tempo, do seu jeito.", "— mesmo que ninguém perceba.", "— com toda a delicadeza do mundo.",
  "— porque o simples também é precioso.", "— e deixe o resto para depois.", "— como quem encontra casa.",
  "— até nos dias mais comuns.", "— sem precisar ser perfeito.", "— apenas por estar aqui.",
  "— e que isso seja suficiente por hoje.", "— como a luz atravessando as folhas.",
  "— uma pequena coisa bonita de cada vez."
];
const phraseWhispers = [
  "Há beleza nas pausas que ninguém vê.",
  "Nem todo florescer faz barulho.",
  "Algumas delicadezas ficam com a gente.",
  "Que a ternura encontre espaço nos seus dias.",
  "Até o caminho mais longo começa em silêncio.",
  "Há luz que chega sem pedir licença.",
  "Guarde este instante como quem guarda uma pétala.",
  "Você pode recomeçar quantas vezes precisar.",
  "Que o mundo seja gentil com seus sonhos.",
  "Nem toda resposta precisa chegar hoje.",
  "Há encontros que continuam mesmo à distância.",
  "Que a esperança tenha sempre uma janela aberta.",
  "Um pequeno detalhe pode mudar toda a paisagem.",
  "Há carinho escondido nos gestos mais simples.",
  "Que nunca falte um lugar para descansar.",
  "Às vezes, continuar já é uma forma de florescer.",
  "Existem belezas que só aparecem devagar.",
  "Que a calma acompanhe seus passos.",
  "Mesmo longe, certas lembranças aquecem.",
  "Deixe que a vida surpreenda você com suavidade."
];

const legacyPhraseBank = phraseWhispers.flatMap(whisper =>
  phraseOpenings.flatMap(opening =>
    phraseMiddles.flatMap(middle =>
      phraseEndings.map(ending => `${opening} ${middle} ${ending} ${whisper}`)
    )
  )
);

const phraseOpeningsNew = [
  "Quando a manhã chega devagar", "Quando a tarde encontra uma janela aberta",
  "Nos dias em que o céu parece distante", "Quando o silêncio pousa sobre a casa",
  "No intervalo entre uma coisa e outra", "Quando a chuva visita o jardim",
  "Nas horas tranquilas do fim do dia", "Quando a luz atravessa as folhas",
  "Ao caminhar sem destino certo", "Quando o vento muda de direção",
  "Nas manhãs que começam sem pressa", "Quando a noite chega mansamente",
  "Em meio aos pequenos acontecimentos", "Quando o mundo parece apressado",
  "Ao encontrar um instante de sossego", "Quando uma lembrança vem de longe",
  "Nas pausas que quase passam despercebidas", "Quando a primavera toca a terra",
  "Ao olhar com atenção para o caminho", "Quando o dia abre espaço para o novo"
];

const phraseMiddlesNew = [
  "o mundo parece respirar com mais calma", "as pequenas coisas voltam a ter voz",
  "uma esperança discreta encontra lugar", "a beleza aparece sem fazer alarde",
  "o coração encontra espaço para descansar", "a vida revela um detalhe inesperado",
  "até o silêncio parece guardar ternura", "um pensamento leve encontra abrigo",
  "o caminho se torna um pouco mais claro", "a calma chega sem pedir explicações",
  "as lembranças ganham contornos suaves", "o instante parece durar um pouco mais",
  "a gentileza encontra novos caminhos", "o simples recupera seu brilho",
  "a imaginação abre uma janela tranquila", "o que parecia distante fica mais perto",
  "a delicadeza se espalha pelos detalhes", "a esperança aprende a caminhar devagar",
  "o cotidiano mostra sua beleza escondida", "um novo começo encontra espaço"
];

const phraseEndingsNew = [
  "Que você possa guardar um pouco dessa calma.", "Nem tudo precisa florescer ao mesmo tempo.",
  "Há beleza também no que cresce em silêncio.", "Que o dia lhe ofereça uma surpresa gentil.",
  "O simples também merece ser celebrado.", "Às vezes, uma pausa já muda a paisagem.",
  "Que haja espaço para respirar e recomeçar.", "Até os pequenos passos fazem parte do caminho.",
  "A vida também acontece nesses instantes quietos.", "Que a ternura acompanhe seus próximos passos.",
  "Algumas coisas bonitas chegam sem aviso.", "O tempo guarda lugar para muitas possibilidades.",
  "Que você encontre beleza no que já está aqui.", "Há dias que pedem apenas um pouco de leveza.",
  "O mundo fica maior quando olhamos com cuidado.", "Que a esperança encontre uma janela aberta.",
  "Toda estação tem seu modo de florescer.", "O caminho continua, mesmo quando seguimos devagar.",
  "Que este instante possa ser suficiente por hoje.", "E há sempre algo novo para descobrir."
];

const phraseBank = phraseOpeningsNew.flatMap(opening =>
  phraseMiddlesNew.flatMap(middle =>
    phraseEndingsNew.map(ending => `${opening}, ${middle}. ${ending}`)
  )
);
const PHRASE_MAP_KEY = "lilium-unique-phrases-v2";
let phraseAssignments = (() => {
  try {
    return JSON.parse(localStorage.getItem(PHRASE_MAP_KEY)) || { next: 0, byId: {} };
  } catch {
    return { next: 0, byId: {} };
  }
})();

function uniquePhraseFor(id) {
  const saveAssignments = () =>
    localStorage.setItem(PHRASE_MAP_KEY, JSON.stringify(phraseAssignments));

  const existing = phraseAssignments.byId[id];

  if (Object.prototype.hasOwnProperty.call(phraseAssignments.byId, id)) {
    if (typeof existing === "number") {
      const oldPhrase = legacyPhraseBank[existing] || `Uma lembrança antiga do jardim, número ${existing + 1}.`;
      phraseAssignments.byId[id] = oldPhrase;
      saveAssignments();
      return oldPhrase;
    }
    return existing;
  }

  const used = new Set(
    Object.values(phraseAssignments.byId).map(value =>
      typeof value === "number" ? legacyPhraseBank[value] : value
    ).filter(Boolean)
  );

  let index = Math.max(0, Number(phraseAssignments.next) || 0);
  while (index < phraseBank.length && used.has(phraseBank[index])) index++;

  const phrase = index < phraseBank.length
    ? phraseBank[index]
    : `O jardim ainda guarda uma descoberta inédita: mensagem número ${index + 1}.`;

  phraseAssignments.byId[id] = phrase;
  phraseAssignments.next = index + 1;
  saveAssignments();
  return phrase;
}
const rareMessages = [
  "Você encontrou um lírio raro. Que a vida também surpreenda você assim: sem aviso, com beleza e no momento certo.",
  "Entre tantas flores, esta guardou um pensamento só dela: há coisas bonitas que acontecem enquanto seguimos caminhando.",
  "Este pequeno brilho é um lembrete: você não precisa florescer igual a ninguém. Seu tempo também é válido.",
  "Uma flor especial para um instante especial. Fique mais um pouco; o jardim não tem horário para terminar."
];

function hash(x, y, salt = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7 + 9182.31) * 43758.5453;
  return n - Math.floor(n);
}
function flowerAt(gx, gy) {
  const rare = hash(gx, gy, 44) > 0.982;
  return {
    id: `${gx},${gy}`, gx, gy, rare,
    x: gx * 178 + hash(gx, gy, 4) * 116 - 58,
    y: gy * 164 + hash(gx, gy, 5) * 104 - 52,
    scale: 0.65 + hash(gx, gy, 6) * 0.52,
    angle: hash(gx, gy, 7) * 0.45 - 0.22,
    tone: Math.floor(hash(gx, gy, 8) * 5),
    phrase: null
  };
}

function drawPetal(ctx, length, width, color, shade) {
  const grad = ctx.createLinearGradient(0, 0, 0, -length);
  grad.addColorStop(0, shade);
  grad.addColorStop(0.48, color);
  grad.addColorStop(1, "#fffdf5");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.bezierCurveTo(-width * 0.95, -length * 0.28, -width * 0.72, -length * 0.88, 0, -length);
  ctx.bezierCurveTo(width * 0.72, -length * 0.88, width * 0.95, -length * 0.28, 0, 1);
  ctx.fill();
  ctx.strokeStyle = "rgba(166,143,119,.17)";
  ctx.lineWidth = 0.65;
  ctx.stroke();
}
function drawLily(ctx, flower, sx, sy, time, found) {
  const palettes = [
    ["#fffdf5", "#e8e0ce"], ["#f8e9e8", "#e6bfc5"], ["#f4edda", "#ddcfaa"],
    ["#fff7ef", "#e9d8cf"], ["#f1f3e8", "#d4dfc9"]
  ];
  const [petal, shadow] = palettes[flower.tone];
  const s = flower.scale;
  ctx.save();
  ctx.translate(sx, sy + Math.sin(time * 0.001 + flower.gx) * 2.2);
  ctx.rotate(flower.angle);
  ctx.scale(s, s);

  // Sombra de contato e caule curvo.
  ctx.fillStyle = "rgba(36,57,38,.10)";
  ctx.beginPath(); ctx.ellipse(0, 8, 23, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#557b55"; ctx.lineWidth = 2.3;
  ctx.beginPath(); ctx.moveTo(0, 1); ctx.bezierCurveTo(7, 24, -5, 39, 1, 66); ctx.stroke();

  ctx.fillStyle = "#668d60";
  ctx.beginPath(); ctx.moveTo(0, 35); ctx.bezierCurveTo(-28, 18, -39, 33, -12, 43); ctx.bezierCurveTo(-5, 43, -1, 40, 0, 35); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1, 48); ctx.bezierCurveTo(25, 28, 38, 39, 10, 56); ctx.bezierCurveTo(5, 57, 2, 53, 1, 48); ctx.fill();

  // Flor em camadas, com pétalas alongadas e ligeiramente assimétricas.
  ctx.translate(0, -4);
  const count = flower.rare ? 7 : 6;
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.rotate((i / count) * Math.PI * 2);
    ctx.translate(0, 3);
    drawPetal(ctx, 34 + (i % 2) * 3, 12.5, petal, shadow);
    ctx.restore();
  }
  ctx.fillStyle = flower.rare ? "#d6b46c" : "#d4b36e";
  ctx.beginPath(); ctx.arc(0, 0, 4.3, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = i * 1.256;
    ctx.strokeStyle = "#c99e55"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
    ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.stroke();
    ctx.fillStyle = "#e5c77e";
    ctx.beginPath(); ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  if (flower.rare) {
    ctx.strokeStyle = "rgba(224,194,126,.8)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
  }
  if (found) {
    ctx.fillStyle = "#9eae79"; ctx.beginPath(); ctx.arc(22, -22, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function App() {
  const canvasRef = useRef(null);
  const camera = useRef({ x: 0, y: 0 });
  const drag = useRef(null);
  const audio = useRef(null);
  const [selected, setSelected] = useState(null);
  const [intro, setIntro] = useState(true);
  const [sound, setSound] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("lilium-theme") || "light");
  const [found, setFound] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
    catch { return []; }
  });
  const [herbarium, setHerbarium] = useState(false);
  const foundSet = useRef(new Set(found));

  useEffect(() => { localStorage.setItem("lilium-theme", theme); }, [theme]);

  useEffect(() => {
    foundSet.current = new Set(found);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(found));
  }, [found]);

  const paint = useCallback((time = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const w = rect.width, h = rect.height, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cam = camera.current;
    const bg = ctx.createLinearGradient(0, 0, w * 0.7, h);
    bg.addColorStop(0, "#dce6d2"); bg.addColorStop(0.48, "#cbdcc2"); bg.addColorStop(1, "#a9c39f");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Claridade filtrada pela copa das árvores.
    for (let i = 0; i < 18; i++) {
      const x = ((i * 283 - cam.x * 0.12) % (w + 260) + w + 260) % (w + 260) - 130;
      const y = ((i * 197 - cam.y * 0.10) % (h + 220) + h + 220) % (h + 220) - 110;
      const r = 65 + (i % 4) * 27;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, r);
      glow.addColorStop(0, "rgba(255,250,218,.23)"); glow.addColorStop(1, "rgba(255,250,218,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    // Folhas, pequenos tufos e pedras em camadas.
    for (let i = 0; i < 260; i++) {
      const x = ((i * 137 - cam.x * 0.32) % (w + 100) + w + 100) % (w + 100) - 50;
      const y = ((i * 83 - cam.y * 0.32) % (h + 100) + h + 100) % (h + 100) - 50;
      ctx.save(); ctx.translate(x, y); ctx.rotate(i * 2.399);
      ctx.fillStyle = ["rgba(64,104,64,.18)", "rgba(105,139,87,.20)", "rgba(225,231,193,.28)"][i % 3];
      ctx.beginPath(); ctx.ellipse(0, 0, 8 + i % 9, 2.2 + i % 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 42; i++) {
      const x = ((i * 251 - cam.x * .22) % (w + 70) + w + 70) % (w + 70) - 35;
      const y = ((i * 149 - cam.y * .22) % (h + 70) + h + 70) % (h + 70) - 35;
      ctx.fillStyle = "rgba(239,235,211,.48)";
      ctx.beginPath(); ctx.ellipse(x, y, 2 + i % 4, 1.5 + i % 2, i, 0, Math.PI * 2); ctx.fill();
    }

    // Flores distribuídas proceduralmente em uma malha sem bordas.
    const minX = Math.floor((cam.x - w / 2) / 178) - 2;
    const maxX = Math.ceil((cam.x + w / 2) / 178) + 2;
    const minY = Math.floor((cam.y - h / 2) / 164) - 2;
    const maxY = Math.ceil((cam.y + h / 2) / 164) + 2;
    const flowers = [];
    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) flowers.push(flowerAt(gx, gy));
    }
    flowers.sort((a, b) => a.y - b.y);
    for (const f of flowers) {
      const sx = f.x - cam.x + w / 2, sy = f.y - cam.y + h / 2;
      if (sx < -90 || sx > w + 90 || sy < -100 || sy > h + 100) continue;
      drawLily(ctx, f, sx, sy, time, foundSet.current.has(f.id));
    }

    // Borboletas pequenas, com trajetórias suaves e independentes.
    for (let i = 0; i < 5; i++) {
      const x = ((w * (0.15 + i * .19) + Math.sin(time * .00022 + i * 2) * 58 - cam.x * .035) % (w + 30) + w + 30) % (w + 30) - 15;
      const y = h * (.25 + (i % 3) * .22) + Math.cos(time * .0003 + i) * 24;
      const flap = Math.sin(time * .012 + i) * .55;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * .0004 + i) * .16);
      ctx.fillStyle = "rgba(250,244,218,.78)";
      ctx.beginPath(); ctx.ellipse(-3, -2, 4, 6 + flap * 2, -.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(3, -2, 4, 6 - flap * 2, .5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(83,103,72,.55)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke(); ctx.restore();
    }

    // Vaga-lumes discretos.
    for (let i = 0; i < 22; i++) {
      const x = ((i * 173 - cam.x * .06 + Math.sin(time * .0007 + i) * 18) % (w + 40) + w + 40) % (w + 40) - 20;
      const y = ((i * 97 - cam.y * .06 + Math.cos(time * .0006 + i) * 16) % (h + 40) + h + 40) % (h + 40) - 20;
      const alpha = .12 + (Math.sin(time * .0014 + i * 3) + 1) * .19;
      ctx.fillStyle = `rgba(255,239,164,${alpha})`;
      ctx.shadowColor = "#fff0a8"; ctx.shadowBlur = 9;
      ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    }
  }, []);

  useEffect(() => {
    let frame;
    const loop = (t) => { paint(t); frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
    const resize = () => paint();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, [paint]);

  const flowerAtPointer = (x, y) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect(), cam = camera.current;
    const worldX = x - rect.width / 2 + cam.x, worldY = y - rect.height / 2 + cam.y;
    const gx = Math.round(worldX / 178), gy = Math.round(worldY / 164);
    let closest = null, distance = Infinity;
    for (let yy = gy - 1; yy <= gy + 1; yy++) for (let xx = gx - 1; xx <= gx + 1; xx++) {
      const f = flowerAt(xx, yy), d = Math.hypot(f.x - worldX, f.y - worldY);
      if (d < 39 * f.scale && d < distance) { closest = f; distance = d; }
    }
    return closest;
  };

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, camX: camera.current.x, camY: camera.current.y, moved: false };
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.current.moved = true;
    camera.current.x = drag.current.camX - dx;
    camera.current.y = drag.current.camY - dy;
  };
  const onPointerUp = (e) => {
    if (drag.current && !drag.current.moved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const f = flowerAtPointer(e.clientX - rect.left, e.clientY - rect.top);
      if (f) {
        setSelected({ ...f, phrase: uniquePhraseFor(f.id) });
        setFound(old => old.includes(f.id) ? old : [...old, f.id]);
      }
    }
    drag.current = null;
  };
  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    try {
      if (next) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = audio.current || new AudioCtx();
        audio.current = ctx; ctx.resume();
        const oscillator = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
        oscillator.type = "sine"; oscillator.frequency.value = 110;
        filter.type = "lowpass"; filter.frequency.value = 240;
        gain.gain.value = .006;
        oscillator.connect(filter); filter.connect(gain); gain.connect(ctx.destination); oscillator.start();
        audio.current.nodes = { oscillator, gain };
      } else if (audio.current?.nodes) {
        const { oscillator, gain } = audio.current.nodes;
        gain.gain.setTargetAtTime(0, audio.current.currentTime, .08);
        oscillator.stop(audio.current.currentTime + .3); audio.current.nodes = null;
      }
    } catch { setSound(false); }
  };

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") { setSelected(null); setHerbarium(false); setIntro(false); }
      if (e.key.startsWith("Arrow") && !selected && !herbarium) {
        const step = 95;
        if (e.key === "ArrowLeft") camera.current.x -= step;
        if (e.key === "ArrowRight") camera.current.x += step;
        if (e.key === "ArrowUp") camera.current.y -= step;
        if (e.key === "ArrowDown") camera.current.y += step;
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [selected, herbarium]);

  const savedFlowers = found.map(id => {
    const [gx, gy] = id.split(",").map(Number);
    return { ...flowerAt(gx, gy), phrase: uniquePhraseFor(id) };
  });

  return (
    <main className={`lilium ${theme === "dark" ? "theme-dark" : "theme-light"}`}>
      <canvas
        ref={canvasRef} className="garden-canvas" aria-label="Jardim infinito de lírios"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null; }}
        onWheel={(e) => { camera.current.x += e.deltaX; camera.current.y += e.deltaY; }}
      />
      <div className="soft-vignette" />
      <header className="garden-top">
        <div className="wordmark">Lilium <span>✦</span></div>
        <div className="top-caption">um jardim sem fim</div>
        <div className="top-actions">
          <button className="glass-button theme-toggle" onClick={() => setTheme(t => t === "light" ? "dark" : "light")} aria-label="Alternar tema">{theme === "light" ? "☾" : "☀"} <span>{theme === "light" ? "Tema escuro" : "Tema claro"}</span></button>
          <button className="glass-button home-button" onClick={() => { camera.current = { x: 0, y: 0 }; }}>⌖ <span>Voltar ao início</span></button>
        </div>
      </header>
      <div className="garden-bottom">
        <div className="discovery-count">{found.length} <span>flores descobertas</span></div>
        <button className="glass-button" onClick={() => setHerbarium(true)}>Meu herbário <span>✧</span></button>
        <button className="glass-button sound-control" onClick={toggleSound}>{sound ? "Som ligado" : "Som desligado"}</button>
      </div>
      <div className="explore-hint">arraste para caminhar · toque em um lírio</div>

      {intro && <div className="intro-screen">
        <div className="intro-panel">
          <div className="intro-ornament">✧　✦　✧</div>
          <div className="eyebrow">UM PEQUENO REFÚGIO</div>
          <h1>Jardim <em>Lilium</em></h1>
          <p>Há um lugar onde o tempo desacelera, as flores guardam palavras e o caminho continua enquanto você quiser.</p>
          <button className="primary-button" onClick={() => setIntro(false)}>Entrar no jardim <span>→</span></button>
          <div className="intro-foot">feito de pequenos instantes</div>
        </div>
      </div>}

      {selected && <div className="modal-layer" onClick={() => setSelected(null)}>
        <section className="message-paper" onClick={e => e.stopPropagation()}>
          <button className="paper-close" onClick={() => setSelected(null)} aria-label="Fechar">×</button>
          <div className="paper-flower">✿</div>
          <div className="paper-kicker">{selected.rare ? "UMA FLOR RARA" : "UMA MENSAGEM ENCONTRADA"}</div>
          <p>{selected.phrase}</p>
          <div className="paper-divider">✧</div>
          <button className="paper-button" onClick={() => setSelected(null)}>Continuar caminhando</button>
        </section>
      </div>}

      {herbarium && <div className="modal-layer" onClick={() => setHerbarium(false)}>
        <section className="message-paper herbarium-paper" onClick={e => e.stopPropagation()}>
          <button className="paper-close" onClick={() => setHerbarium(false)} aria-label="Fechar">×</button>
          <div className="paper-kicker">CADERNO BOTÂNICO</div>
          <h2>Seu herbário</h2>
          <p className="herbarium-intro">Cada flor que você encontra deixa uma pequena lembrança por aqui.</p>
          <div className="saved-list">
            {savedFlowers.length ? savedFlowers.map(f => <article key={f.id}><span>{f.rare ? "✦" : "❧"}</span>{f.phrase}</article>) : <p className="empty-herbarium">Ainda não há flores guardadas. O jardim está esperando sua primeira descoberta.</p>}
          </div>
          <button className="paper-button" onClick={() => setHerbarium(false)}>Voltar ao jardim</button>
        </section>
      </div>}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);




