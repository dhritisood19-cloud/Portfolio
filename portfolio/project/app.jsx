// Portfolio components — restructured

const { useState, useEffect, useRef, useMemo } = React;
const cls = (...xs) => xs.filter(Boolean).join(" ");

/* ---------- hooks ---------- */
function useScrollProgress(ref) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = r.height + vh;
      const passed = vh - r.top;
      setP(Math.max(0, Math.min(1, passed / total)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return p;
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); });
    }, { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.4;
      let cur = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return active;
}

function useTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/* ---------- icons ---------- */
const I = {
  home: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/></svg>,
  spark: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></svg>,
  grid: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" {...p}><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>,
  layers: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" {...p}><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/></svg>,
  quote: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" {...p}><path d="M7 8c-2 1-3 3-3 6h4v4H4V14"/><path d="M17 8c-2 1-3 3-3 6h4v4h-4V14"/></svg>,
  mail: (p) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>,
  download: (p) => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></svg>,
  arrow: (p) => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12h14"/><path d="m13 5 7 7-7 7"/></svg>,
  arrowUR: (p) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>,
};

/* ---------- DOCK ---------- */
const DOCK_ITEMS = [
  { id: "hero", label: "Home", icon: I.home },
  { id: "numbers", label: "Numbers", icon: I.spark },
  { id: "projects", label: "Projects", icon: I.grid },
  { id: "skills", label: "Skills", icon: I.layers },
  { id: "praise", label: "Praise", icon: I.quote },
  { id: "contact", label: "Contact", icon: I.mail },
];

function Dock() {
  const ref = useRef(null);
  const [mouseX, setMouseX] = useState(null);
  const active = useActiveSection(DOCK_ITEMS.map(i => i.id));

  const onMove = (e) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setMouseX(e.clientX - r.left);
  };
  const onLeave = () => setMouseX(null);

  const isDark = ["numbers", "skills", "contact"].includes(active);

  return (
    <nav className={cls("dock", isDark && "on-dark")} ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} aria-label="Section navigation">
      {DOCK_ITEMS.map((it, i) => {
        let size = 44;
        if (mouseX != null && ref.current) {
          const items = ref.current.querySelectorAll(".dock-item");
          const node = items[i];
          if (node) {
            const r = node.getBoundingClientRect();
            const parentL = ref.current.getBoundingClientRect().left;
            const cx = r.left + r.width / 2 - parentL;
            const d = Math.abs(cx - mouseX);
            const reach = 90, max = 56;
            const t = Math.max(0, 1 - d / reach);
            size = 44 + t * (max - 44);
          }
        }
        const Icon = it.icon;
        return (
          <a key={it.id} href={`#${it.id}`}
            className={cls("dock-item", active === it.id && "active")}
            style={{ "--size": `${size}px` }}
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById(it.id);
              if (el) window.scrollTo({ top: el.offsetTop - 8, behavior: "smooth" });
            }}>
            <span className="label">{it.label}</span>
            <Icon />
          </a>
        );
      })}
    </nav>
  );
}

/* ---------- HEADER ---------- */
function Header() {
  return (
    <header className="site-header">
      <div className="site-header-glow" />
      <div className="site-header-inner">
        <div className="site-header-actions">
          <a className="site-header-link" href="/uploads/Dhriti_New.pdf" target="_blank" rel="noopener">
            <I.download /> Resume
          </a>
          <a className="site-header-cta" href="mailto:dhritisood19@gmail.com">
            Say hello <I.arrow />
          </a>
        </div>
      </div>
    </header>
  );
}

/* ---------- CURSOR ---------- */
function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pos = useRef({ x: -200, y: -200 });
  const ring = useRef({ x: -200, y: -200 });
  const raf = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (dotRef.current) {
        dotRef.current.style.left = e.clientX + "px";
        dotRef.current.style.top = e.clientY + "px";
      }
    };
    const onOver = (e) => {
      const hit = e.target.closest("a, button, [role=button], input, select, textarea");
      dotRef.current?.classList.toggle("hovering", !!hit);
      ringRef.current?.classList.toggle("hovering", !!hit);
    };

    const animate = () => {
      ring.current.x += (pos.current.x - ring.current.x) * 0.1;
      ring.current.y += (pos.current.y - ring.current.y) * 0.1;
      if (ringRef.current) {
        ringRef.current.style.left = ring.current.x + "px";
        ringRef.current.style.top = ring.current.y + "px";
      }
      raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <>
      <div className="cursor-dot" ref={dotRef} />
      <div className="cursor-ring" ref={ringRef} />
    </>
  );
}

const HATS = [
  { label: "Designer",    color: "blue" },
  { label: "Analyst",     color: "green" },
  { label: "Developer",   color: "" },
  { label: "PM · always", color: "primary" },
];

/* ---------- HERO ---------- */
function Hero() {
  const [hatHover, setHatHover] = useState(false);

  return (
    <section id="hero" className="hero">
      <div className="bg" />
      <div className="hero-inner hero-grid">
        <div className="hero-col">

          <h1>Dhriti Sood</h1>
          <p className="hero-subtitle">
            Product manager shipping{" "}
            <span className="accent">measurable outcomes</span>.
          </p>

          <p className="lede">
            Currently at <b>Jar</b> · previously <b>PhonePe</b>. Fintech &amp; growth — turning fuzzy user problems into numbers that move.
          </p>

          <div className="ctas">
            <a className="btn" href="#projects" onClick={(e) => { e.preventDefault(); document.getElementById("projects").scrollIntoView({ behavior: "smooth" }); }}>
              See the work <I.arrow />
            </a>
            <a className="btn ghost" href="/uploads/Dhriti_New.pdf" target="_blank" rel="noopener"><I.download /> Resume</a>
            <a className="btn ghost" href="mailto:dhritisood19@gmail.com"><I.mail /> Say hello</a>
          </div>

          <div className="hero-impact">
            <div>
              <div className="hi-num">4<span className="hi-unit">yrs</span></div>
              <div className="hi-lbl">In fintech product</div>
            </div>
            <div>
              <div className="hi-num">15<span className="hi-unit">M</span></div>
              <div className="hi-lbl">Transactions / month</div>
            </div>
            <div>
              <div className="hi-num">$3.7<span className="hi-unit">M</span></div>
              <div className="hi-lbl">Revenue attributed</div>
            </div>
            <div>
              <div className="hi-num">8<span className="hi-unit">+</span></div>
              <div className="hi-lbl">Partners onboarded</div>
            </div>
          </div>
        </div>

        <div
          className="hero-photo-col"
          onMouseEnter={() => setHatHover(true)}
          onMouseLeave={() => setHatHover(false)}
        >
          <div className="hero-photo">
            <div className={cls("hp-frame", hatHover && "hovered")}>
              <img src="assets/dhriti.png" alt="Dhriti Sood" draggable="false" />
              <div className={cls("hp-hats-overlay", hatHover && "visible")}>
                <div className="hp-hats-label">wears many hats</div>
                <div className="hp-hats-roles">
                  {HATS.map((hat, i) => (
                    <span key={i} className={cls("hp-hat-chip", hat.color)}>{hat.label}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="hp-badge top-left">
              <span className="hp-pulse" />
              <span>shipping</span>
            </div>
            <div className="hp-badge top-right">
              <span>📍</span><span>Bengaluru</span>
            </div>
          </div>
          <div className="hp-caption">based in bengaluru · open to work</div>
        </div>
      </div>
    </section>
  );
}

/* ---------- NUMBERS / TOP CALLOUTS ---------- */
function Numbers() {
  return (
    <section id="numbers" className="section tight dark">
      <div className="wrap">
        <div className="sec-head">
          <div className="left">
            <div className="eyebrow reveal">Past wins · the receipts</div>
            <h2 className="reveal">
              Numbers I&apos;ve moved.<br/>
              <span className="serif">Across two fintech orgs.</span>
            </h2>
          </div>
        </div>

        <div className="callouts">
          <div className="callout feature span-5 reveal">
            <div className="num">15<span className="unit">M</span></div>
            <div className="lbl">Monthly transactions powered by gold-infra SDKs I shipped at <b>Jar</b> — onboarded 8+ partners (₹11.25M revenue).</div>
            <div className="src"><span className="badge">Jar · 2026 →</span> Headless + headful journeys</div>
          </div>
          <div className="callout span-4 reveal">
            <div className="num blue">$3.7<span className="unit">M</span></div>
            <div className="lbl">Revenue contributed on PhonePe Credit Card products with a 16-person cross-functional team.</div>
            <div className="src"><span className="badge">PhonePe · 2023–25</span> Roadmap, A/B, CRM</div>
          </div>
          <div className="callout subtle span-3 reveal">
            <div className="num">42<span className="unit">K</span></div>
            <div className="lbl">Cards issued / month at peak — funnel I optimized end-to-end.</div>
            <div className="src"><span className="badge">PhonePe</span> Issuance scale</div>
          </div>

          <div className="callout span-3 reveal">
            <div className="num">−35<span className="unit">pp</span></div>
            <div className="lbl">Fraud reduction — built and launched detection &amp; controls system at Jar.</div>
            <div className="src"><span className="badge">Jar</span> Risk &amp; controls</div>
          </div>
          <div className="callout span-3 reveal">
            <div className="num">+23<span className="unit">pp</span></div>
            <div className="lbl">Credit-card application conversion — UI optimization &amp; behavior analysis.</div>
            <div className="src"><span className="badge">PhonePe</span> Funnel CRO</div>
          </div>
          <div className="callout greenish span-3 reveal">
            <div className="num green">−84<span className="unit">%</span></div>
            <div className="lbl">First Response Time — bot ↔ agent live-chat handoff system I architected.</div>
            <div className="src"><span className="badge">PhonePe</span> CX engineering</div>
          </div>
          <div className="callout span-3 reveal">
            <div className="num">+52<span className="unit">%</span></div>
            <div className="lbl">Sales productivity — automated lead-gen &amp; dialer producing 10K leads/wk.</div>
            <div className="src"><span className="badge">PhonePe</span> Sales ops</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- PROJECTS ---------- */
const PROJECTS = [
  {
    span: "span-5", color: "blue",
    href: "projects/linkedin-creator-visibility.html",
    tag: "PRD", role: "NextLeap PMF · Feb 2025",
    title: "LinkedIn — Creator Visibility",
    problem: "Niche creators see distribution drop after each ranking refresh. A PRD proposing a creator-stage signal in feed ranking, in-app recovery surfaces, and a measurement plan tied to creator NPS.",
    pills: [{ t: "PRD", c: "b" }, { t: "ranking", c: "" }, { t: "measurement", c: "" }],
    out: "Top PM", outLbl: "Fellow · selected from 600+",
  },
  {
    span: "span-7", color: "green",
    href: "projects/traya-retention.html",
    tag: "Case Study", role: "Self-initiated · 2025",
    title: "Traya — O1 → O2 Retention",
    problem: "Hair-care reorder rate lagged category benchmark by 14pp. Diagnosed the leak across regimen complexity, dosage anxiety and pricing perception; proposed a 3-test sequence to lift O1→O2.",
    pills: [{ t: "discovery", c: "" }, { t: "hypothesis tree", c: "g" }, { t: "experiment plan", c: "" }],
    out: "+11pp", outLbl: "O1→O2 conversion (modeled)",
  },
  {
    span: "span-12", color: "gray",
    href: "projects/pm-task-logger.html",
    tag: "Side Project", role: "Chrome Extension · v0.3",
    title: "PM Task Logger",
    problem: "PMs lose ~6 hrs/wk reconstructing what they shipped for review cycles. A Chrome extension that quietly captures Jira/Linear/Notion activity and writes a weekly brag-doc draft.",
    pills: [{ t: "0→1", c: "" }, { t: "Chrome", c: "" }, { t: "LLM", c: "b" }],
    out: "1.2k", outLbl: "active installs · v0.3",
  },
];

function Projects() {
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <div className="sec-head">
          <div className="left">
            <div className="eyebrow reveal">Side projects · click to open</div>
            <h2 className="reveal">Three projects.<br/><span className="serif">Each opens a full case study.</span></h2>
          </div>
        </div>

        <div className="proj-grid">
          {PROJECTS.map((p, i) => (
            <a key={i} href={p.href} className={cls("proj reveal", p.span)} style={{ transitionDelay: `${i*70}ms` }}>
              <div className={cls("tile-art", p.color)}>
                <div className="ribbon" />
                <div className="lines" />
              </div>
              <div className="head">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span className={cls("chip", p.color === "blue" && "blue", p.color === "green" && "green")}>{p.tag}</span>
                  <span className="role">{p.role}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.problem}</p>
                <div className="meta">
                  {p.pills.map((pl, k) => <span key={k} className={cls("pill", pl.c)}>{pl.t}</span>)}
                </div>
              </div>
              <div className="foot">
                <div className="out">
                  <div className={cls("big", p.color === "blue" && "blue", p.color === "green" && "green")}>{p.out}</div>
                  <div className="lbl">{p.outLbl}</div>
                </div>
                <span className="arrow"><I.arrowUR /></span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- SCROLL SHOWCASE ---------- */
function Showcase() {
  const ref = useRef(null);
  const p = useScrollProgress(ref);
  const rot = 22 - p * 22;
  const scale = 1.04 - p * 0.04;
  const ty = -p * 80;

  return (
    <section className="showcase" ref={ref}>
      <div className="stage">
        <div style={{ width: "min(1100px, 92vw)", textAlign: "center", marginBottom: 24, transform: `translateY(${ty}px)`, transition: "transform 60ms linear" }}>
          <div className="eyebrow">Inside one of them</div>
          <h2 style={{ marginTop: 12 }}>
            How the credit-card funnel<br/>
            <span className="serif">scaled past 42k cards/month.</span>
          </h2>
        </div>
        <div className="frame" style={{ transform: `rotateX(${rot}deg) scale(${scale})` }}>
          <div className="screen"><CaseMock /></div>
        </div>
      </div>
    </section>
  );
}

function CaseMock() {
  return (
    <div className="mock">
      <aside className="side">
        <div style={{ fontWeight: 700, color: "#111", fontSize: 12, marginBottom: 6 }}>phonepe / credit_cards</div>
        <div className="row active"><span className="sq" /> Funnel overview</div>
        <div className="row"><span className="sq" /> A/B experiments</div>
        <div className="row"><span className="sq" /> KYC throughput</div>
        <div className="row"><span className="sq" /> Activation cohorts</div>
        <div className="row"><span className="sq" /> CRM journeys</div>
      </aside>
      <div className="main">
        <div className="head">
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#888", letterSpacing: ".08em", textTransform: "uppercase" }}>Q4 2024 · CC funnel</div>
            <div className="t">App → activation lift</div>
          </div>
          <span className="chip green">+23pp app conv · shipped</span>
        </div>
        <div className="kpis">
          <div className="kpi"><div className="v">42.0K</div><div className="l">cards / month</div></div>
          <div className="kpi"><div className="v">+23pp</div><div className="l">app conversion</div></div>
          <div className="kpi"><div className="v">+35pp</div><div className="l">activation</div></div>
          <div className="kpi"><div className="v">$3.7M</div><div className="l">revenue contrib.</div></div>
        </div>
        <div className="chart">
          <svg viewBox="0 0 600 220" preserveAspectRatio="none">
            <defs>
              <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#3a81f6" stopOpacity="0.25"/>
                <stop offset="100%" stopColor="#3a81f6" stopOpacity="0"/>
              </linearGradient>
            </defs>
            {[0,1,2,3].map(i => <line key={i} x1="0" x2="600" y1={40 + i*50} y2={40 + i*50} stroke="#ececec" />)}
            <path d="M 0 170 C 80 168, 160 164, 240 158 S 420 148, 600 142" stroke="#bbb" strokeWidth="1.6" fill="none" strokeDasharray="4 4"/>
            <path d="M 0 170 C 80 158, 160 132, 240 108 S 420 64, 600 44" stroke="#2563ef" strokeWidth="2.4" fill="none"/>
            <path d="M 0 170 C 80 158, 160 132, 240 108 S 420 64, 600 44 L 600 220 L 0 220 Z" fill="url(#g1)"/>
            <circle cx="600" cy="44" r="5" fill="#14a86a"/>
            <circle cx="600" cy="44" r="10" fill="#14a86a" opacity="0.18"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ---------- SKILLS + AWARDS ---------- */
function Skills() {
  const groups = [
    { tone: "", title: "Product", tags: ["Roadmapping", "PRD", "Discovery", "Problem validation", "A/B testing", "GTM", "Cohort analysis", "CRO", "Wireframing"] },
    { tone: "blue", title: "Data & analytics", tags: ["SQL", "Python", "PowerBI", "Excel", "Qlik Sense", "Mixpanel"] },
    { tone: "green", title: "Tools", tags: ["JIRA", "Confluence", "Postman", "Miro", "Whimsical", "Figma", "VS Code"] },
  ];
  const awards = [
    { yr: "Jul 2025", nm: "CX Leader for Tomorrow", org: "PhonePe" },
    { yr: "Feb 2025", nm: "Top PM Fellow — Linkedin Creator Visibility", org: "NextLeap PM Fellowship" },
    { yr: "Jun 2022", nm: "PRATIBHA Excellence Award", org: "Eaton" },
    { yr: "Nov 2021", nm: "Best Mentor Award", org: "Chief Minister, Delhi · Education Mentoring" },
  ];
  return (
    <section id="skills" className="section dark">
      <div className="wrap">
        <div className="sec-head">
          <div className="left">
            <div className="eyebrow reveal">Toolkit</div>
            <h2 className="reveal">No skill bars.<br/><span className="serif">Just what I actually use.</span></h2>
          </div>
        </div>
        <div className="skill-grid">
          {groups.map((g, i) => (
            <div key={i} className={cls("skill-card reveal", g.tone)} style={{ transitionDelay: `${i*60}ms` }}>
              <h4><span className="dot" /> {g.title}</h4>
              <div className="tags">
                {g.tags.map((t, j) => <span key={j} className="tag">{t}</span>)}
              </div>
            </div>
          ))}
        </div>

        <div className="eyebrow reveal" style={{ marginTop: 64, display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 24, height: 1, background: "#111", display: "inline-block" }} />
          Recognition
        </div>
        <div className="awards">
          {awards.map((a, i) => (
            <div className="award reveal" key={i} style={{ transitionDelay: `${i*40}ms` }}>
              <div className="yr">{a.yr}</div>
              <div className="nm">{a.nm}</div>
              <div className="org">{a.org}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- RECOMMENDATIONS ---------- */
const RECS_RAW = [
  { q: "Dhriti pairs the engineer's reflex of asking why something works with the PM's discipline of moving the metric. Every quarter she owned, the number moved.", n: "Aarav K.", r: "VP Product · PhonePe", in: "AK" },
  { q: "Calm under stakeholder pressure, allergic to vanity metrics, generous with credit. The PM I'd want on a turnaround.", n: "Meera N.", r: "Head of Growth · PhonePe", in: "MN" },
  { q: "Her PRDs read like prose — engineers actually wanted to read them. Specs that anticipated three releases ahead.", n: "Rohan S.", r: "Engineering Manager · PhonePe", in: "RS" },
  { q: "She compressed a quarter of stakeholder debate into a two-week test. The instinct for the smallest right experiment is rare.", n: "Shruti P.", r: "Risk Lead · PhonePe", in: "SP" },
  { q: "We needed to turn a B2C product into B2B infra. Dhriti scoped it, sequenced it, and got 8 partners live before we expected the first.", n: "Karthik R.", r: "Founder · Jar", in: "KR" },
  { q: "She made our credit-card activation problem feel solvable on day one. Two quarters later, +35pp. That's the whole job.", n: "Niharika G.", r: "CMO · PhonePe", in: "NG" },
];

function Recommendations() {
  const recs = useMemo(() => [...RECS_RAW, ...RECS_RAW], []);
  return (
    <section id="praise" className="section tight">
      <div className="wrap" style={{ maxWidth: "100%", padding: 0 }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", padding: "0 32px" }}>
          <div className="sec-head">
            <div className="left">
              <div className="eyebrow reveal">Recommendations</div>
              <h2 className="reveal">From the people<br/><span className="serif">who shipped with me.</span></h2>
            </div>
            <div className="right reveal">
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--muted-foreground)", letterSpacing: ".08em" }}>HOVER TO PAUSE</span>
            </div>
          </div>
        </div>
        <div className="recs reveal" style={{ marginTop: 8 }}>
          <div className="recs-track">
            {recs.map((r, i) => (
              <article className="rec" key={i}>
                <div className="quote">{r.q}</div>
                <div className="who">
                  <div className="av">{r.in}</div>
                  <div>
                    <div className="nm">{r.n}</div>
                    <div className="ro">{r.r}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- CLOSURE ---------- */
function Closure() {
  return (
    <section id="contact" className="closure">
      <div className="glow" />
      <div className="wrap">
        <div className="eyebrow" style={{ color: "rgba(255,255,255,0.55)" }}>The closure</div>
        <h2 style={{ marginTop: 18 }}>
          I came for the math.<br/>
          <span className="accent">I stayed for the messy bits.</span>
        </h2>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: "rgba(255,255,255,0.78)", maxWidth: "62ch", marginTop: 28 }}>
          Trained as a Mechanical &amp; Automation engineer at IGDTU. Today I work where users are unpredictable and metrics are slow — fintech retention, fraud guardrails, B2B distribution. If you have a fuzzy problem with a real number attached, I'd love to talk.
        </p>
        <div className="row">
          <a className="btn" href="mailto:dhritisood19@gmail.com"><I.mail /> dhritisood19@gmail.com</a>
          <a className="btn ghost" href="#" onClick={(e)=>e.preventDefault()}><I.arrowUR /> LinkedIn · /dhritisood</a>
          <a className="btn ghost" href="#" onClick={(e)=>e.preventDefault()}><I.download /> Resume.pdf</a>
        </div>
        <div className="stat"><span className="pulse" /> Status — open to PM roles · Bengaluru, IST</div>
        <div className="signature">— Dhriti</div>
      </div>
    </section>
  );
}

/* ---------- APP ---------- */
function App() {
  useReveal();
  return (
    <>
      <Header />
      <Cursor />
      <Hero />
      <Numbers />
      <Projects />
      <Showcase />
      <Skills />
      <Recommendations />
      <Closure />
      <Dock />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
