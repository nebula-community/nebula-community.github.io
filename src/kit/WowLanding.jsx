// WoW Forever page sections. Texts: content/games/wow-forever/landing.json · raid positions: recruitment.json → positions.
// Server-rendered (search engines read them), so nothing here may touch window or document while rendering.
const DS_L = globalThis.NebulaDesignSystem_8e7380;

const FACTION = { Orda: { key: 'horde', icon: 'swords' }, Alleanza: { key: 'alliance', icon: 'shield' } };
// <base href> would resolve a bare "#id" to the home page: section links carry the page address.
const wowAnchor = (id) => NB_HREF('game/wow-forever') + '#' + id;

function DiscordButton({ children, variant }) {
  const { Button } = DS_L;
  return <Button size="lg" variant={variant} icon="message-circle" href={NB_DATA.site.discord} target="_blank" rel="noopener">{children}</Button>;
}

// A link that opens one of the detail tabs further down the page
function TabLink({ id, openTab, children }) {
  return <a className="kit-wow-more" href={wowAnchor(id)} onClick={(e) => { e.preventDefault(); openTab(id); }}>{children} →</a>;
}

function SectionHead({ title, lead }) {
  return <div className="kit-head"><h2 className="kit-h2">{title}</h2>{lead && <p className="kit-lead">{lead}</p>}</div>;
}

function WowHero({ image, openTab }) {
  const { Badge, Button } = DS_L;
  const L = NB_WOW.landing, H = L.hero;
  const go = (h) => (e) => { e.preventDefault(); openTab(h); };
  return <section className="kit-ghero kit-wow-hero" style={{ backgroundImage: `url(${image})` }} data-screen-label="Game page">
    <div className="kit-container kit-ghero__in">
      <nav className="kit-crumbs" aria-label="Percorso"><a href={NB_HREF('home')}>Nebula Inn</a><span aria-hidden="true">/</span><a href={NB_HREF('games')}>Giochi</a><span aria-hidden="true">/</span><span aria-current="page">WoW Forever</span></nav>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}><span className="nb-eyebrow">{H.eyebrow}</span>{NB_WOW.recruitment.open && <Badge tone="ok" dot>Reclutamento aperto</Badge>}</div>
      <h1 className="kit-h1 kit-wow-hero__title">{H.title}</h1>
      <p className="kit-wow-hero__sub">{H.subtitle}</p>
      <p className="kit-lead">{H.text}</p>
      <ul className="kit-wow-banners">{L.guilds.list.map((g) => { const f = FACTION[g.faction];
        return <li key={g.id}><a className={'kit-wow-banner kit-fac--' + f.key} href={wowAnchor(g.id)} onClick={go(g.id)}><DS_L.Icon name={f.icon} size={22} /><span><b>{g.name}</b><small>{g.faction} · {g.kind}</small></span></a></li>; })}</ul>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><DiscordButton>{H.ctaDiscord}</DiscordButton><Button size="lg" variant="secondary" iconRight="arrow-down" href={wowAnchor('gilde')} onClick={go('gilde')}>{H.ctaGuilds}</Button></div>
    </div>
  </section>;
}

function WowAbout() {
  const A = NB_WOW.landing.about;
  return <section className="kit-wow-sec">
    <div className="kit-container" style={{ display: 'grid', gap: 36 }}>
      <div className="kit-wow-about">
        <div style={{ display: 'grid', gap: 16 }}>
          <h2 className="kit-h2">{A.title}</h2>
          <p className="kit-lead">{A.lead}</p>
          <p style={{ color: 'var(--text-2)' }}>{A.text}</p>
          <p><a className="kit-wow-more" href={NB_HREF('about')}>La Locanda, la casa di NEBULA →</a></p>
        </div>
        <p className="kit-wow-motto">{A.motto}</p>
      </div>
      <ul className="kit-wow-cards">{A.principles.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
    </div>
  </section>;
}

function WowPositions({ openTab }) {
  const { Icon } = DS_L;
  const R = NB_WOW.recruitment;
  return <div className="kit-wow-positions">
    <h4>Reclutamento WoW Forever: posizioni raid aperte</h4>
    {R.positions.length
      ? <ul>{R.positions.map((p) => <li key={p.label} style={{ '--c': WOW_CLASSES[p.class][1] }}><b>{p.count}</b><i aria-hidden="true" /><span>{p.label}</span></li>)}</ul>
      : <p><Icon name="info" size={16} /> Nessuna posizione raid aperta al momento.</p>}
    <p>{R.social}</p>
    <TabLink id="recruitment" openTab={openTab}>Requisiti e dettaglio per classe</TabLink>
  </div>;
}

function WowGuilds({ openTab }) {
  const { Icon } = DS_L;
  const G = NB_WOW.landing.guilds;
  return <section className="kit-wow-sec">
    <div className="kit-container">
      <SectionHead title={G.title} lead={G.lead} />
      <ul className="kit-wow-server" aria-label="Server">{NB_DATA.wow.spec.map(([k, v]) => <li key={k}><span>{k}</span>{v}</li>)}</ul>
      <div className="kit-wow-guilds">{G.list.map((g) => { const f = FACTION[g.faction];
        return <article key={g.id} id={g.id} className={'kit-wow-guild kit-fac--' + f.key} aria-labelledby={g.id + '-t'}>
          <header>
            <span className="kit-wow-guild__emblem"><Icon name={f.icon} size={30} /></span>
            <div>
              <span className="kit-wow-guild__tag">{g.faction} · {g.kind}</span>
              <h3 id={g.id + '-t'}>{g.name} <span>– {g.faction}</span></h3>
            </div>
          </header>
          <p className="kit-wow-guild__sub">{g.subtitle}</p>
          <p style={{ color: 'var(--text-2)' }}>{g.text}</p>
          <dl>{g.facts.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
          {g.positions && NB_WOW.recruitment.open && <WowPositions openTab={openTab} />}
          {g.grow && <div className="kit-wow-guild__grow"><h4>{g.grow.title}</h4><p>{g.grow.text}</p><div><DiscordButton variant="secondary">Entra nel Discord</DiscordButton></div></div>}
        </article>; })}</div>
    </div>
  </section>;
}

// How to get in: the two paths, the application (videos, form, what happens next) and the first day. Said once, here.
function WowJoin() {
  const { Icon, Card, Button } = DS_L;
  const P = NB_WOW.landing.paths, C = NB_WOW.copy, A = NB_WOW.application;
  return <section className="kit-wow-sec">
    <div className="kit-container" style={{ display: 'grid', gap: 48 }}>
      <div>
        <SectionHead title={P.title} lead={P.lead} />
        <div className="kit-wow-paths">{P.list.map((p) => <article key={p.id} className="kit-wow-path">
          <h3>{p.question}</h3>
          <div className="nb-eyebrow">{p.name}</div>
          <p style={{ color: 'var(--text-2)' }}>{p.text}</p>
          <ul className="kit-list">{p.requirements.map((t) => <li key={t}><Icon name="check" /><span>{t}</span></li>)}</ul>
          <p className="kit-note"><Icon name="info" size={18} /><span>{p.note}</span></p>
        </article>)}</div>
      </div>
      <div style={{ display: 'grid', gap: 16 }}>
        <h3 className="kit-h3">{P.stepsTitle}</h3>
        <p style={{ color: 'var(--text-1)', fontWeight: 600 }}>{P.stepsText}</p>
        <p style={{ color: 'var(--text-2)' }}>{A.lead}</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><DiscordButton>Entra nel Discord</DiscordButton><Button size="lg" variant="secondary" iconRight="external-link" href={A.playlistUrl} target="_blank" rel="noopener noreferrer">Guarda la playlist</Button></div>
      </div>
      <WowApplication />
      <div style={{ display: 'grid', gap: 18 }}>
        <h3 className="kit-h3">{C.info.firstDayTitle}</h3>
        <ol className="kit-wow-steps">{NB_WOW.firstDay.map(([t, d], i) => <li key={t}><span className="kit-step__n" aria-hidden="true">0{i + 1}</span><h4>{t}</h4><p>{d}</p></li>)}</ol>
        <p style={{ color: 'var(--text-2)' }}>{C.info.firstDayOutro}</p>
        <p style={{ color: 'var(--text-2)' }}>{C.join.next}</p>
      </div>
    </div>
  </section>;
}

function WowDiscord() {
  const { Icon } = DS_L;
  const D = NB_WOW.landing.discord;
  return <section className="kit-wow-sec">
    <div className="kit-container">
      <div className="kit-wow-discord">
        <SectionHead title={D.title} lead={D.lead} />
        <ul className="kit-wow-rules">{D.rules.map((r) => <li key={r.title}><Icon name={r.icon} size={24} /><h3>{r.title}</h3><p>{r.text}</p></li>)}</ul>
        <p className="kit-note"><Icon name="clock" size={18} /><span>{D.inactivity}</span></p>
        <div><DiscordButton>{D.cta}</DiscordButton></div>
      </div>
    </div>
  </section>;
}

function WowValues() {
  const { Card, Icon } = DS_L;
  const C = NB_WOW.copy;
  const V = NB_WOW.landing.values;
  return <section className="kit-wow-sec">
    <div className="kit-container">
      <SectionHead title={V.title} lead={V.lead} />
      <ul className="kit-wow-cards kit-wow-cards--three">{V.list.map((v) => <li key={v.title}><h3>{v.title}</h3><p>{v.text}</p></li>)}</ul>
      <p style={{ color: 'var(--text-2)', marginTop: 24, maxWidth: '70ch' }}>{V.note} <a href={NB_HREF('about/regolamento')}>Leggi il Regolamento</a>.</p>
      <Card style={{ display: 'grid', gap: 14, marginTop: 32, maxWidth: 720 }}><h3 style={{ font: 'var(--type-h3)' }}>{C.pact.notForYouTitle}</h3>
        <ul className="kit-list">{NB_DATA.wow.nonFa.map((t) => <li key={t}><Icon name="minus" /><span>{t}</span></li>)}</ul>
        <p style={{ color: 'var(--text-3)', font: 'var(--type-small)' }}>{C.pact.notForYouNote}</p></Card>
    </div>
  </section>;
}

function WowFinale() {
  const F = NB_WOW.landing.finale;
  return <section className="kit-wow-sec kit-wow-finale" aria-labelledby="wow-finale">
    <div className="kit-container">
      <h2 id="wow-finale">{F.quote}</h2>
      <p>{F.text}</p>
      <DiscordButton>{F.cta}</DiscordButton>
    </div>
  </section>;
}

Object.assign(globalThis, { WowHero, WowAbout, WowGuilds, WowJoin, WowDiscord, WowValues, WowFinale });
