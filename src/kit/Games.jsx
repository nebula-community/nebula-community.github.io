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
function useHashTab(ids, panelId) {
  const [tab, setTab] = React.useState(ids[0] || 'info');
  const show = () => requestAnimationFrame(() => {
    const p = document.getElementById(panelId); if (!p) return;
    p.focus({ preventScroll: true });
    p.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  React.useEffect(() => {
    // arriving from a shared link (…/#faq): the tab is shown, not left at the top of the page
    const f = () => { const h = decodeURIComponent(location.hash.slice(1)); if (ids.includes(h)) { setTab(h); show(); } };
    f();
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f);
  }, []);
  const choose = (id) => { setTab(id); history.replaceState(history.state, '', location.pathname + location.search + '#' + id); };
  // a link elsewhere on the page: the change happens out of sight, so bring the panel on screen
  const open = (id) => { choose(id); show(); };
  return [tab, choose, open];
}

function GamePage() {
  const { Tabs, Button, Card, Icon, Dialog } = DS_G;
  const g = NB_DATA.games[0], w = NB_DATA.wow;
  const TABS = NB_WOW.tabs || [];
  const [tab, setTab, openTab] = useHashTab(TABS.map((t) => t.id), 'wow-panel');
  const C = NB_WOW.copy, D = NB_WOW.landing.details;
  const joinLinks = { discord: NB_DATA.site.discord, playlist: NB_WOW.application.playlistUrl, form: NB_WOW.application.formUrl };
  const [img, setImg] = React.useState(null);
  const gallery = w.gallery;
  return <main className="kit-page kit-wow">
    <WowHero image={g.heroImage || g.image} />
    <WowSectionNav />
    <WowAbout />
    <WowGuilds openTab={openTab} />
    <WowPaths openTab={openTab} />
    <WowDiscord />
    <WowValues />
    <section id="dettagli" className="kit-wow-details">
      <div className="kit-container kit-head" style={{ marginBottom: 0, maxWidth: 'var(--container)', paddingBottom: 20 }}><h2 className="kit-h2">{D.title}</h2><p className="kit-lead">{D.lead}</p></div>
      <div className="kit-tabsbar"><div className="kit-container"><Tabs collapse variant="underline" id="wow" panelId="wow-panel" tabs={TABS.map(t => ({ value: t.id, label: t.label }))} value={tab} onChange={setTab} label="Approfondimenti" /></div></div>
      <div className="kit-container" style={{ padding: '48px var(--gutter) var(--section-y)' }}>
        <div key={tab} className="kit-page kit-tabpanel" id="wow-panel" role="tabpanel" aria-labelledby={'wow-tab-' + tab} tabIndex={0}>
          {tab === 'info' && <WowInfo />}
          {tab === 'recruitment' && <WowRecruitment />}
          {tab === 'loot' && <WowLoot />}
          {tab === 'roster' && <WowRoster />}
          {tab === 'progress' && <WowProgress />}
          {tab === 'join' && <div style={{ display: 'grid', gap: 28 }}>
            <h2 className="kit-h2">{C.join.title}</h2>
            <p className="kit-lead">{NB_WOW.application.lead}</p>
            <div className="kit-steps">{C.join.steps.map(({ title: t, text: d, link, linkLabel }, i) => <Card key={t} style={{ display: 'grid', gap: 10, alignContent: 'start' }}><span className="kit-step__n">0{i + 1}</span><div style={{ font: 'var(--type-h4)' }}>{t}</div><p style={{ color: 'var(--text-2)' }}>{d}</p>{joinLinks[link] && <div><Button size="sm" variant="secondary" href={joinLinks[link]} target="_blank" rel="noopener noreferrer" iconRight="external-link">{linkLabel}</Button></div>}</Card>)}</div>
            <WowApplication />
            <p style={{ color: 'var(--text-2)' }}>{C.join.next}</p>
          </div>}
          {tab === 'pact' && <div className="kit-two">
            <div style={{ display: 'grid', gap: 20 }}><h2 className="kit-h2">{C.pact.title}</h2>
              <ul className="kit-list">{w.patto.map(([ic, t, d]) => <li key={t}><Icon name={ic} /><span><b>{t}</b> — {d}</span></li>)}</ul></div>
            <Card style={{ display: 'grid', gap: 14 }}><div style={{ font: 'var(--type-h3)' }}>{C.pact.notForYouTitle}</div>
              <ul className="kit-list">{w.nonFa.map(t => <li key={t}><Icon name="minus" /><span>{t}</span></li>)}</ul>
              <p style={{ color: 'var(--text-3)', font: 'var(--type-small)' }}>{C.pact.notForYouNote}</p></Card>
          </div>}
          {tab === 'ranks' && <WowRanks />}
          {tab === 'calendar' && <WowCalendar />}
          {tab === 'gallery' && <div style={{ display: 'grid', gap: 24 }}><div className="kit-head" style={{ marginBottom: 0 }}><h2 className="kit-h2">{C.gallery.title}</h2><p className="kit-lead">{C.gallery.lead}</p></div><div className="kit-gallery">{gallery.map(s => <button type="button" key={s.src} className="kit-gallery__item" aria-label={"Apri l’immagine: " + s.alt} style={{ backgroundImage: `url(${s.src})` }} onClick={() => setImg(s)} />)}</div></div>}
          {tab === 'faq' && <WowFaq />}
        </div>
      </div>
    </section>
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
