import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const phrases = [
  "Algumas coisas bonitas merecem ser apreciadas sem pressa.",
  "Que nunca faltem motivos pequenos para sorrir.",
  "Até os dias nublados guardam um pouco de luz.",
  "Você merece encontrar beleza até nas coisas mais simples.",
  "Às vezes, a felicidade está escondida nos detalhes.",
  "Que seus sonhos encontrem caminhos para florescer.",
  "O mundo fica um pouquinho mais bonito quando você sorri.",
  "Não tenha pressa. As coisas bonitas também levam tempo.",
  "Que a leveza encontre você mesmo nos dias difíceis.",
  "Existem momentos simples que acabam se tornando especiais.",
  "Nunca subestime a beleza de um novo começo.",
  "Que a vida sempre encontre uma maneira de surpreender você.",
  "Algumas flores não precisam de motivo para florescer.",
  "Você merece dias tranquilos e momentos inesquecíveis.",
  "Que sempre exista algo bonito esperando por você amanhã.",
  "Até uma pequena pausa pode mudar o rumo de um dia.",
  "Há beleza em continuar, mesmo devagar.",
  "Que seus caminhos sejam cheios de descobertas bonitas.",
  "O melhor de algumas coisas é simplesmente poder apreciá-las.",
  "Espero que hoje você encontre um motivo inesperado para sorrir."
];

const specialPhrases = [
  "Se você chegou até aqui, encontrou uma das pequenas surpresas deste jardim.",
  "Este cantinho foi criado pensando em algo que você gosta. Espero que ele faça seu dia um pouco mais bonito.",
  "Entre tantas flores, esta foi escolhida para guardar uma mensagem especial: nunca deixe de cultivar aquilo que faz você feliz.",
  "Não existe pressa neste jardim. Pode ficar o tempo que quiser."
];

function Lily({ index, special, onClick }) {
  const colors = ["white", "pink", "cream"];
  const color = colors[index % colors.length];

  return (
    <button
      className={`lily lily-${color} ${special ? "special" : ""}`}
      onClick={onClick}
      aria-label="Descobrir mensagem do lírio"
      style={{ "--tilt": `${(index % 5 - 2) * 5}deg` }}
    >
      <span className="flower-glow" />
      <svg viewBox="0 0 120 130" className="flower-svg">
        <path d="M60 103 Q48 120 62 130" fill="none" stroke="#648b65" strokeWidth="3" />
        <path d="M59 116 Q28 92 24 112 Q43 126 59 116" fill="#638c69" />
        <path d="M62 118 Q91 91 99 108 Q82 128 62 118" fill="#759b73" />
        <g className="petals">
          <ellipse cx="60" cy="48" rx="15" ry="36" fill="var(--petal)" transform="rotate(0 60 75)" />
          <ellipse cx="60" cy="48" rx="15" ry="36" fill="var(--petal)" transform="rotate(60 60 75)" />
          <ellipse cx="60" cy="48" rx="15" ry="36" fill="var(--petal)" transform="rotate(120 60 75)" />
          <ellipse cx="60" cy="48" rx="15" ry="36" fill="var(--petal)" transform="rotate(180 60 75)" />
          <ellipse cx="60" cy="48" rx="15" ry="36" fill="var(--petal)" transform="rotate(240 60 75)" />
          <ellipse cx="60" cy="48" rx="15" ry="36" fill="var(--petal)" transform="rotate(300 60 75)" />
        </g>
        <circle cx="60" cy="75" r="7" fill="#d6a34c" />
        <g fill="#d8a94e">
          <circle cx="60" cy="62" r="2.3" />
          <circle cx="69" cy="68" r="2" />
          <circle cx="51" cy="68" r="2" />
          <circle cx="67" cy="82" r="2" />
          <circle cx="53" cy="82" r="2" />
        </g>
      </svg>
      {special && <span className="special-star">✦</span>}
    </button>
  );
}

function App() {
  const [flowers, setFlowers] = useState(() =>
    Array.from({ length: 18 }, (_, i) => i)
  );
  const [selected, setSelected] = useState(null);
  const [started, setStarted] = useState(false);
  const [sound, setSound] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    const node = bottomRef.current;
    if (!node) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setFlowers(old => {
          const next = old.length;
          return [...old, ...Array.from({ length: 12 }, (_, i) => next + i)];
        });
      }
    }, { rootMargin: "500px" });

    observer.observe(node);
    return () => observer.disconnect();
  }, [flowers.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function getMessage(index) {
    const special = index % 17 === 8 || index === 3;
    if (special) return specialPhrases[Math.floor(index / 3) % specialPhrases.length];
    return phrases[index % phrases.length];
  }

  return (
    <main className="world">
      <div className="sky" />
      <div className="moon" />
      <div className="stars" aria-hidden="true">
        {Array.from({ length: 45 }, (_, i) => (
          <span key={i} style={{
            left: `${(i * 37) % 100}%`,
            top: `${(i * 19) % 65}%`,
            animationDelay: `${(i % 8) * .6}s`
          }}>✦</span>
        ))}
      </div>

      <header className="topbar">
        <div className="brand">lilium<span> ✧</span></div>
        <button className="sound-button" onClick={() => setSound(!sound)}>
          {sound ? "♫ Som ativado" : "♫ Som desligado"}
        </button>
      </header>

      {showIntro && (
        <section className="intro">
          <div className="eyebrow">UM PEQUENO LUGAR NO MUNDO</div>
          <h1>Um jardim para<br /><em>descobrir sem pressa.</em></h1>
          <p>Existem coisas bonitas que merecem um pouco mais de tempo.</p>
          <button className="enter-button" onClick={() => {
            setStarted(true);
            setShowIntro(false);
            document.getElementById("garden")?.scrollIntoView({ behavior: "smooth" });
          }}>
            Entrar no jardim <span>↓</span>
          </button>
          <div className="intro-flower">✿</div>
        </section>
      )}

      <section id="garden" className={`garden ${started ? "entered" : ""}`}>
        <div className="garden-heading">
          <span>✧</span>
          <p>TOQUE NAS FLORES</p>
          <span>✧</span>
        </div>

        <div className="garden-grid">
          {flowers.map((index) => {
            const special = index % 17 === 8 || index === 3;
            return (
              <div
                className="flower-spot"
                key={index}
                style={{
                  "--delay": `${(index % 11) * -.37}s`,
                  "--height": `${(index % 4) * 15}px`,
                  "--side": `${(index % 3 - 1) * 8}px`
                }}
              >
                <Lily
                  index={index}
                  special={special}
                  onClick={() => setSelected({
                    index,
                    special,
                    message: getMessage(index)
                  })}
                />
              </div>
            );
          })}
        </div>

        <div className="more-garden" ref={bottomRef}>
          <span>✧</span>
          <p>O jardim continua...</p>
          <span>✧</span>
        </div>
      </section>

      <footer className="footer">
        <span>feito com cuidado</span>
        <span>✿</span>
        <span>lilium</span>
      </footer>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="message-card" onClick={e => e.stopPropagation()}>
            <button className="close-button" onClick={() => setSelected(null)}>×</button>
            <div className="message-flower">
              <Lily index={selected.index} special={selected.special} onClick={() => {}} />
            </div>
            <div className="message-label">
              {selected.special ? "UMA PEQUENA SURPRESA" : "UMA MENSAGEM PARA VOCÊ"}
            </div>
            <p className="message-text">{selected.message}</p>
            <div className="message-end">✧</div>
            <button className="back-button" onClick={() => setSelected(null)}>
              Voltar ao jardim
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);
