import { useEffect, useMemo, useRef, useState } from 'react';
import { cases, type CaseFile } from './data/cases';

type View = 'stage' | 'open' | 'reader';
const mod = (value: number, length: number) => (value + length) % length;

function Branding({ onHome }: { onHome: () => void }) {
  return <button className="branding" onClick={onHome} aria-label="Zur Fallakten-Auswahl">
    <span className="brand-mark">M.I.U.</span><span className="brand-name">MARKETING INVESTIGATION UNIT</span><span className="brand-by">by Sophie &amp; Erik</span>
  </button>;
}

function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <div className={`menu-panel ${open ? 'is-open' : ''}`} aria-hidden={!open}>
    <div className="menu-kicker">M.I.U. / BEREICHE</div>
    <nav aria-label="Hauptnavigation">
      <button onClick={onClose}>01 <span>Fallakten</span></button>
      <button disabled>02 <span>Pinnwand</span><small>in Vorbereitung</small></button>
      <button disabled>03 <span>Tresor</span><small>in Vorbereitung</small></button>
    </nav>
    <p>Marketing Investigation Unit<br />Sophie &amp; Erik · 2026</p>
  </div>;
}

function Dust() {
  const particles = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ left: `${(i * 37) % 96}%`, top: `${14 + ((i * 53) % 70)}%`, '--delay': `${-(i % 9)}s`, '--duration': `${12 + (i % 7)}s` })), []);
  return <div className="dust" aria-hidden="true">{particles.map((p, i) => <i key={i} style={p as React.CSSProperties} />)}</div>;
}

function CaseFolder({ item, position, onSelect, onOpen }: { item: CaseFile; position: 'left' | 'active' | 'right'; onSelect: () => void; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const onPointerMove = (event: React.PointerEvent) => {
    if (position !== 'active' || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--tilt-x', `${((event.clientY - box.top) / box.height - .5) * -4}deg`);
    ref.current.style.setProperty('--tilt-y', `${((event.clientX - box.left) / box.width - .5) * 5}deg`);
  };
  const resetTilt = () => { ref.current?.style.setProperty('--tilt-x', '0deg'); ref.current?.style.setProperty('--tilt-y', '0deg'); };
  return <button ref={ref} className={`case-folder case-${position} status-${item.status}`} onClick={() => position === 'active' ? onOpen() : onSelect()} onPointerMove={onPointerMove} onPointerLeave={resetTilt} aria-label={position === 'active' ? `${item.title}, Fallakte ${item.caseNumber} öffnen` : `${item.title}, Fallakte auswählen`} data-testid={`case-${item.id}-${position}`}>
    <img src={position === 'active' ? item.coverAsset : item.perspectiveAsset} alt="" draggable="false" />
    {item.status === 'coming-soon' && <span className="future-label"><b>FALL {item.caseNumber}</b><em>VERSCHLUSSSACHE</em><small>{item.topic}</small></span>}
  </button>;
}

function Stage({ active, setActive, openCase }: { active: number; setActive: (i: number) => void; openCase: () => void }) {
  const previous = mod(active - 1, cases.length), next = mod(active + 1, cases.length);
  return <main className="case-stage" data-testid="case-stage">
    <div className="spotlight" aria-hidden="true" /><Dust />
    <div className="carousel" aria-live="polite">
      <CaseFolder item={cases[previous]} position="left" onSelect={() => setActive(previous)} onOpen={openCase} />
      <CaseFolder item={cases[active]} position="active" onSelect={() => {}} onOpen={openCase} />
      <CaseFolder item={cases[next]} position="right" onSelect={() => setActive(next)} onOpen={openCase} />
    </div>
    <button className="arrow arrow-left" aria-label="Vorherige Fallakte" onClick={() => setActive(previous)}>‹</button>
    <button className="arrow arrow-right" aria-label="Nächste Fallakte" onClick={() => setActive(next)}>›</button>
    <div className="case-caption"><span>FALL {cases[active].caseNumber}</span><strong>{cases[active].status === 'active' ? 'AKTIVE ERMITTLUNG' : 'ZUGRIFF AUSSTEHEND'}</strong><i /></div>
    <div className="floor" aria-hidden="true" />
  </main>;
}

function OpenCase({ item, openReader, close }: { item: CaseFile; openReader: () => void; close: () => void }) {
  return <main className="open-case" data-testid="open-case">
    <div className="open-spotlight" aria-hidden="true" /><Dust />
    <div className="open-folder-wrap">
      <img className="open-folder" src={item.openAsset} alt={`Geöffnete Fallakte ${item.title}`} />
      <button className="catalog-hit" onClick={openReader} aria-label="IKEA-Katalog im Vollbild öffnen" data-testid="catalog-preview"><span>KATALOG ÖFFNEN</span></button>
    </div>
    <button className="close-case" onClick={close}><span>×</span> FALLAKTE SCHLIESSEN</button>
    <p className="open-hint">Katalog anklicken, um die Ermittlungsakte zu lesen</p>
  </main>;
}

function Reader({ item, close }: { item: CaseFile; close: () => void }) {
  const [page, setPage] = useState(0), count = item.pageCount ?? 0;
  const prev = () => setPage(p => Math.max(0, p - (p === 1 ? 1 : 2)));
  const next = () => setPage(p => Math.min(count - 1, p + (p === 0 ? 1 : 2)));
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); if (event.key === 'ArrowLeft') prev(); if (event.key === 'ArrowRight') next(); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });
  const pageSrc = (n: number) => `${item.contentPath}/page-${String(n + 1).padStart(2, '0')}.jpg`;
  const shown = page === 0 ? [0] : [page, page + 1].filter(n => n < count);
  return <main className="reader" data-testid="catalog-reader">
    <header className="reader-bar"><div><b>M.I.U.</b><span>FALL {item.caseNumber} / {item.title}</span></div><div className="reader-progress">SEITE {shown[0] + 1}{shown.length > 1 ? `–${shown[1] + 1}` : ''} / {count}</div><button onClick={close}>ZURÜCK ZUR FALLAKTE <span>×</span></button></header>
    <section className={`page-spread ${shown.length === 1 ? 'single' : ''}`} aria-label="Katalogseiten">{shown.map(n => <img key={n} src={pageSrc(n)} alt={`Katalogseite ${n + 1}`} />)}</section>
    <button className="reader-arrow reader-prev" onClick={prev} disabled={page === 0} aria-label="Vorherige Seite">‹</button><button className="reader-arrow reader-next" onClick={next} disabled={page >= count - 1} aria-label="Nächste Seite">›</button>
    <footer className="reader-footer"><span>← → BLÄTTERN</span><i>{Array.from({ length: count }, (_, i) => <b key={i} className={shown.includes(i) ? 'active' : ''} />)}</i><span>ESC ZURÜCK</span></footer>
  </main>;
}

export function App() {
  const [active, setActive] = useState(0), [view, setView] = useState<View>('stage'), [menu, setMenu] = useState(false);
  const item = cases[active];
  const openActive = () => { if (item.status === 'active') setView('open'); };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (view !== 'stage' || menu) return; if (event.key === 'ArrowLeft') setActive(a => mod(a - 1, cases.length)); if (event.key === 'ArrowRight') setActive(a => mod(a + 1, cases.length)); if (event.key === 'Enter' && cases[active].status === 'active') setView('open'); if (event.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [view, menu, active]);
  const goHome = () => { setView('stage'); setActive(0); setMenu(false); };
  return <div className={`app view-${view} ${menu ? 'menu-open' : ''}`}>
    {view === 'reader' ? <Reader item={item} close={() => setView('open')} /> : <>
      <Branding onHome={goHome} />
      <button className={`menu-toggle ${menu ? 'is-open' : ''}`} onClick={() => setMenu(v => !v)} aria-label={menu ? 'Menü schließen' : 'Menü öffnen'} aria-expanded={menu}><span /><span /><span /></button>
      <Menu open={menu} onClose={() => setMenu(false)} />
      <div className={`scene ${menu ? 'scene-dimmed' : ''}`}>{view === 'stage' && <Stage active={active} setActive={setActive} openCase={openActive} />}{view === 'open' && <OpenCase item={item} openReader={() => setView('reader')} close={() => setView('stage')} />}</div>
      <footer className="site-footer"><span>© M.I.U. 2026</span><span>INTERN / VERTRAULICH</span></footer>
    </>}
  </div>;
}
