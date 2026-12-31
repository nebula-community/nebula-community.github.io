const DS_G = globalThis.NebulaDesignSystem_8e7380;

function GamesIndex({ go }) {
  const { GameCard, Tag } = DS_G;
  const [f, setF] = React.useState('Tutti');
  const genres = ['Tutti', ...new Set(NB_DATA.games.map(g => g.genre))];
  const list = NB_DATA.games.filter(g => f === 'Tutti' || g.genre === f);
  return <main className="kit-page">
    <section className="kit-phero" data-screen-label="Games index"><div className="kit-container kit-phero__in">
      <div className="nb-eyebrow">I tavoli della locanda</div>
      <h1 className="kit-h1">Giochi</h1>
      <p className="kit-lead" style={{ maxWidth: '56ch' }}>Ogni sezione porta il nome Nebula. Cambia il gioco, non la casa.</p>
    </div></section>
    <section className="kit-container" style={{ paddingBottom: 'var(--section-y)' }}>
      <div className="kit-filters">{genres.map(g => <Tag key={g} selected={f === g} onClick={() => setF(g)}>{g}</Tag>)}</div>
      <div className="kit-grid">{list.map((g, i) => <Reveal key={g.slug} delay={i * 100}><GameCard {...g} href={g.placeholder ? undefined : NB_HREF('game/' + g.slug)} /></Reveal>)}</div>
    </section>
  </main>;
}

// The open tab lives in the address (#join, #faq…): it survives a reload and can be shared as a link.
// The address is written from location.pathname because <base href> would resolve a bare "#join" to the home page.
// The hash is read after mounting: the page is also rendered at build time, where there is no address.
// Old addresses and in-page names that now live inside a tab:
const WOW_ALIAS = { info: 'gilde', nebulah: 'gilde', nebulaa: 'gilde', pact: 'valori', 'come-partecipare': 'join', dettagli: 'chi-siamo' };
function useHashTab(ids, panelId) {
  const [tab, setTab] = React.useState(ids[0]);
  const show = (target, focus) => requestAnimationFrame(() => {
    const el = document.getElementById(target); if (!el) return;
    if (focus) el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  // h: a tab id or an alias. A guild name scrolls to its card, everything else to the top of the panel.
  const reveal = (h, focus) => {
    const id = WOW_ALIAS[h] || h; if (!ids.includes(id)) return false;
    setTab(id); show(h === 'nebulah' || h === 'nebulaa' ? h : panelId, focus); return true;
  };
  const write = (h) => history.replaceState(history.state, '', location.pathname + location.search + '#' + h);
  React.useEffect(() => {
    // arriving from a shared link (…/#faq): the tab is shown, not left below the hero
    const f = () => reveal(decodeURIComponent(location.hash.slice(1)), true);
    f();
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f);
  }, []);
  // from the menu: focus stays on the menu (arrow keys keep working)
  const choose = (id) => { write(id); reveal(id, false); };
  // from a link elsewhere on the page
  const open = (h) => { if (reveal(h, true)) write(h); };
  return [tab, choose, open];
}

function GamePage() {
  const { Tabs, Dialog } = DS_G;
  const g = NB_DATA.games[0];
  const TABS = NB_WOW.tabs || [];
  const ids = TABS.map((t) => t.id);
  const [tab, choose, openTab] = useHashTab(ids, 'wow-panel');
  const C = NB_WOW.copy;
  const [img, setImg] = React.useState(null);
  const gallery = NB_DATA.wow.gallery;
  // Text panels are always in the page, only hidden: search engines read them all.
  const text = (id, el) => ids.includes(id) && <div hidden={tab !== id}>{el}</div>;
  // The others are built when opened (live data, images).
  const data = (id, el) => tab === id && <div className="kit-container kit-wow-tab">{el}</div>;
  return <main className="kit-page kit-wow">
    <WowHero image={g.heroImage || g.image} openTab={openTab} />
    <div>
      <div className="kit-tabsbar"><div className="kit-container"><Tabs collapse variant="underline" id="wow" panelId="wow-panel" tabs={TABS.map(t => ({ value: t.id, label: t.label }))} value={tab} onChange={choose} label="Sezioni della pagina" /></div></div>
      <div className="kit-wow-panel kit-tabpanel" id="wow-panel" role="tabpanel" aria-labelledby={'wow-tab-' + tab} tabIndex={0}>
        {text('chi-siamo', <WowAbout />)}
        {text('gilde', <WowGuilds openTab={openTab} />)}
        {text('join', <WowJoin />)}
        {text('discord', <WowDiscord />)}
        {text('valori', <WowValues />)}
        {text('faq', <div className="kit-container kit-wow-tab"><WowFaq /></div>)}
        {data('recruitment', <WowRecruitment />)}
        {data('ranks', <WowRanks />)}
        {data('progress', <WowProgress />)}
        {data('roster', <WowRoster />)}
        {data('loot', <WowLoot />)}
        {data('calendar', <WowCalendar />)}
        {data('gallery', <div style={{ display: 'grid', gap: 24 }}><div className="kit-head" style={{ marginBottom: 0 }}><h2 className="kit-h2">{C.gallery.title}</h2><p className="kit-lead">{C.gallery.lead}</p></div><div className="kit-gallery">{gallery.map(s => <button type="button" key={s.src} className="kit-gallery__item" aria-label={"Apri l’immagine: " + s.alt} style={{ backgroundImage: `url(${s.src})` }} onClick={() => setImg(s)} />)}</div></div>)}
      </div>
    </div>
    <WowFinale />
    <Dialog open={!!img} title="Galleria" onClose={() => setImg(null)}>{img && <figure style={{ margin: 0, display: 'grid', gap: 10 }}><img src={img.src} alt={img.alt || ''} style={{ borderRadius: 12 }} />{img.alt && !img.alt.startsWith('[[') && <figcaption style={{ font: 'var(--type-small)', color: 'var(--text-2)' }}>{img.alt}</figcaption>}</figure>}</Dialog>
  </main>;
}

function EventsPage() {
  const { EventItem, Skeleton, Toast, Tabs, Badge } = DS_G;
  const [loading, setLoading] = React.useState(true);
  const [view, setView] = React.useState('Lista');
  React.useEffect(() => { const t = setTimeout(() => setLoading(false), 1400); return () => clearTimeout(t); }, []);
  return <main className="kit-page">
    <section className="kit-phero" data-screen-label="Events"><div className="kit-container kit-phero__in">
      <div className="nb-eyebrow">Missioni</div><h1 className="kit-h1">Eventi</h1>
      <p className="kit-lead" style={{ maxWidth: '56ch' }}>Il calendario si aggiorna da solo: vedi subito l’ultima versione salvata, poi quella fresca.</p>
    </div></section>
    <section className="kit-container" style={{ paddingBottom: 'var(--section-y)', maxWidth: 940 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <Tabs tabs={['Lista', 'Mese']} value={view} onChange={setView} />
        {loading ? <Badge tone="warn" dot>Aggiorno…</Badge> : <Badge tone="ok" dot>Aggiornato</Badge>}
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        {loading ? [0, 1, 2].map(i => <Skeleton key={i} height={82} radius={12} />) : NB_DATA.events.map((e, i) => <Reveal key={i} delay={i * 70}><EventItem {...e} action={<Badge tone="placeholder">[[DATA]]</Badge>} /></Reveal>)}
      </div>
    </section>
  </main>;
}

Object.assign(globalThis, { GamesIndex, GamePage, EventsPage });
