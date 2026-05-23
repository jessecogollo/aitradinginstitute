import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart3,
  Bitcoin,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock,
  GraduationCap,
  LineChart,
  ListChecks,
  LockKeyhole,
  MessageSquareText,
  Search,
  ShieldCheck,
  Star,
  Target,
  Trophy,
  WalletCards,
} from "lucide-react";
import { course, CourseModule, CourseSection } from "./course";
import "./styles.css";

const storageKey = "ati-course-progress-v1";
const indexRefreshMs = 60 * 60 * 1000;

type IndexQuote = {
  symbol: string;
  label: string;
  price: number;
  change: number;
  updatedAt: string;
  source: string;
  status: "live" | "fallback";
};

const defaultIndexQuote: IndexQuote = {
  symbol: "URTH.US",
  label: "Global Market Index Proxy",
  price: 158.42,
  change: 0.64,
  updatedAt: new Date().toISOString(),
  source: "Fallback model",
  status: "fallback",
};

const testimonials = [
  {
    name: "Maya R.",
    role: "Systematic trader",
    result: "Built a backtesting workflow that replaced spreadsheet decisions with repeatable risk rules.",
  },
  {
    name: "Daniel K.",
    role: "Python developer",
    result: "Shipped a market scanner, execution checklist, and investor-style strategy report in eight weeks.",
  },
  {
    name: "Elena P.",
    role: "Portfolio analyst",
    result: "Moved from discretionary signals to portfolio construction, VaR, and drawdown controls.",
  },
];

const tweetCards = [
  {
    handle: "@quantmaya",
    text: "The capstone forced me to connect research, risk, execution, and investor reporting. That changed how I think about trading systems.",
    metric: "42K simulated AUM dashboard",
  },
  {
    handle: "@pythonalpha",
    text: "Best part was not another indicator. It was learning how to design an AI-assisted research pipeline with validation before execution.",
    metric: "3 strategies validated",
  },
  {
    handle: "@riskfirst",
    text: "Finally built kill switches, exposure limits, and a proper post-trade review loop. The risk module alone was worth it.",
    metric: "31% lower max drawdown in tests",
  },
];

const cryptoMethods = [
  {
    id: "btc",
    name: "Bitcoin",
    symbol: "BTC",
    envKey: "VITE_BTC_PAYMENT_URI",
    payLink: import.meta.env.VITE_BTC_PAYMENT_URI as string | undefined,
  },
  {
    id: "sol",
    name: "Solana Pay",
    symbol: "SOL",
    envKey: "VITE_SOLANA_PAY_URL",
    payLink: import.meta.env.VITE_SOLANA_PAY_URL as string | undefined,
  },
  {
    id: "usdt",
    name: "USDT",
    symbol: "USDT",
    envKey: "VITE_USDT_PAYMENT_URI",
    payLink: import.meta.env.VITE_USDT_PAYMENT_URI as string | undefined,
  },
  {
    id: "bts",
    name: "BitShares",
    symbol: "BTS",
    envKey: "VITE_BTS_PAYMENT_URI",
    payLink: import.meta.env.VITE_BTS_PAYMENT_URI as string | undefined,
  },
];

function useProgress() {
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    } catch {
      return [];
    }
  });

  const toggle = (id: string) => {
    setCompleted((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  };

  return { completed, toggle };
}

function useGlobalIndexQuote() {
  const [quote, setQuote] = useState<IndexQuote>(defaultIndexQuote);

  useEffect(() => {
    let cancelled = false;

    const loadQuote = async () => {
      try {
        const response = await fetch("https://stooq.com/q/l/?s=urth.us&f=sd2t2ohlcv&h&e=csv", {
          cache: "no-store",
        });
        const csv = await response.text();
        const [, row] = csv.trim().split(/\r?\n/);
        const [symbol, date, time, open, high, low, close] = row.split(",");
        const price = Number(close);
        const openPrice = Number(open);

        if (!price || !openPrice) throw new Error("Invalid index quote");

        if (!cancelled) {
          setQuote({
            symbol,
            label: "Global Market Index Proxy",
            price,
            change: ((price - openPrice) / openPrice) * 100,
            updatedAt: new Date(`${date}T${time}`).toISOString(),
            source: "Stooq URTH.US",
            status: "live",
          });
        }
      } catch {
        if (!cancelled) {
          setQuote({ ...defaultIndexQuote, updatedAt: new Date().toISOString() });
        }
      }
    };

    loadQuote();
    const interval = window.setInterval(loadQuote, indexRefreshMs);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  return quote;
}

function firstSection(module: CourseModule, title: string) {
  return module.sections.find((section) => section.title.toLowerCase().includes(title.toLowerCase()));
}

function moduleTopics(module: CourseModule) {
  return (
    firstSection(module, "Topics")?.body ??
    firstSection(module, "Strategies")?.body ??
    firstSection(module, "Markets")?.body ??
    firstSection(module, "Companies")?.body ??
    []
  );
}

function moduleExercise(module: CourseModule) {
  return firstSection(module, "Exercises")?.body ?? firstSection(module, "Practical")?.body ?? [];
}

function moduleDeliverables(module: CourseModule) {
  return firstSection(module, "Deliverables")?.body ?? firstSection(module, "Final Deliverables")?.body ?? [];
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Sparkline({ quote }: { quote: IndexQuote }) {
  const points = useMemo(() => {
    const direction = quote.change >= 0 ? 1 : -1;
    return Array.from({ length: 18 }, (_, index) => {
      const x = (index / 17) * 260;
      const wave = Math.sin(index * 0.9) * 11 + Math.cos(index * 0.43) * 7;
      const trend = direction * index * 1.8;
      const y = 92 - wave - trend;
      return `${x},${Math.max(18, Math.min(118, y))}`;
    }).join(" ");
  }, [quote.change]);

  return (
    <svg className="sparkline" viewBox="0 0 260 132" role="img" aria-label="Global index chart">
      <path d="M0 106 H260 M0 70 H260 M0 34 H260" />
      <polyline points={points} />
    </svg>
  );
}

function MarketIndexCard() {
  const quote = useGlobalIndexQuote();
  const isUp = quote.change >= 0;

  return (
    <section className="market-card" id="market-index">
      <div>
        <p className="eyebrow">Live Market Context</p>
        <h2>{quote.label}</h2>
        <p>
          Connected to {quote.source}. The quote refreshes every hour and falls back gracefully if the browser cannot
          reach the data provider.
        </p>
      </div>
      <div className="chart-card">
        <div className="quote-row">
          <div>
            <span>{quote.symbol}</span>
            <strong>{quote.price.toFixed(2)}</strong>
          </div>
          <span className={isUp ? "quote-change up" : "quote-change"}>{isUp ? "+" : ""}{quote.change.toFixed(2)}%</span>
        </div>
        <Sparkline quote={quote} />
        <div className="chart-meta">
          <span>{quote.status === "live" ? "Live data" : "Fallback data"}</span>
          <span>Updated {new Date(quote.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      </div>
    </section>
  );
}

function CryptoCheckout() {
  const { meta } = course;
  const [selectedTrack, setSelectedTrack] = useState(meta.pricing[2]?.title ?? meta.pricing[0]?.title ?? "MBA Elite Track");
  const [selectedMethod, setSelectedMethod] = useState(cryptoMethods[1].id);
  const method = cryptoMethods.find((item) => item.id === selectedMethod) ?? cryptoMethods[0];
  const track = meta.pricing.find((item) => item.title === selectedTrack);

  return (
    <section className="checkout-section" id="enroll">
      <div className="section-heading">
        <p className="eyebrow">Enroll With Crypto</p>
        <h2>Choose a track and pay with BTC, Solana, USDT, or BTS.</h2>
        <p>
          The checkout is ready for merchant payment links. Add the matching `VITE_*` payment URI in `.env` to enable
          production collection.
        </p>
      </div>

      <div className="checkout-grid">
        <div className="track-picker">
          {meta.pricing.map((pricing) => (
            <button
              className={selectedTrack === pricing.title ? "track-option active" : "track-option"}
              key={pricing.title}
              onClick={() => setSelectedTrack(pricing.title)}
            >
              <strong>{pricing.title}</strong>
              <span>{pricing.body[0]}</span>
            </button>
          ))}
        </div>

        <div className="checkout-panel">
          <div className="panel-title">
            <WalletCards size={18} />
            <h3>Crypto Checkout</h3>
          </div>
          <label>
            Payment method
            <select value={selectedMethod} onChange={(event) => setSelectedMethod(event.target.value)}>
              {cryptoMethods.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.symbol})
                </option>
              ))}
            </select>
          </label>

          <div className="invoice-box">
            <span>{selectedTrack}</span>
            <strong>{track?.body[0] ?? "Custom quote"}</strong>
            <small>{method.name} payment rail</small>
          </div>

          {method.payLink ? (
            <a className="checkout-button" href={method.payLink}>
              <Bitcoin size={18} />
              Continue to {method.symbol} Payment
            </a>
          ) : (
            <button className="checkout-button disabled" disabled>
              <LockKeyhole size={18} />
              Configure {method.envKey}
            </button>
          )}

          <p className="checkout-note">
            Final settlement, confirmation webhooks, refunds, and tax receipts require a merchant provider or backend
            invoice service before launch.
          </p>
        </div>
      </div>
    </section>
  );
}

function LandingPage({ completedCount, moduleCount }: { completedCount: number; moduleCount: number }) {
  const { meta, modules, semesters } = course;
  const pillars = [
    "Quantitative strategy research",
    "AI trading systems engineering",
    "Portfolio and risk infrastructure",
    "Hedge fund operations",
  ];
  const featuredModules = modules.filter((module) => [3, 8, 11, 14, 18, 20].includes(module.number ?? 0));

  return (
    <div className="landing-page">
      <header className="site-nav">
        <div className="brand-lockup">
          <div className="brand-mark">
            <LineChart size={22} />
          </div>
          <div>
            <span>AI Trading Institute</span>
            <strong>Quant MBA</strong>
          </div>
        </div>
        <nav>
          <button onClick={() => scrollToId("curriculum")}>Curriculum</button>
          <button onClick={() => scrollToId("results")}>Results</button>
          <button onClick={() => scrollToId("enroll")}>Enroll</button>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow">{meta.subtitle}</p>
          <h1>{meta.title}</h1>
          <p>
            A professional e-learning program for traders, developers, analysts, and future portfolio managers building
            AI-driven financial systems.
          </p>
          <div className="hero-actions">
            <button className="primary-action" onClick={() => scrollToId("enroll")}>
              Enroll Now
              <ChevronRight size={18} />
            </button>
            <button className="secondary-action" onClick={() => scrollToId("course-os")}>
              Preview Course OS
            </button>
          </div>
        </div>
        <div className="hero-terminal">
          <div className="terminal-top">
            <span />
            <span />
            <span />
          </div>
          <pre>{`strategy = AIQuantSystem(
  research="macro + price + ML",
  risk_engine="VaR + kill switches",
  execution="API + event-driven",
)

portfolio.deploy(mode="simulated")`}</pre>
        </div>
      </section>

      <section className="stat-band">
        <div>
          <strong>{modules.length}</strong>
          <span>modules plus capstone</span>
        </div>
        <div>
          <strong>{semesters.length}</strong>
          <span>professional semesters</span>
        </div>
        <div>
          <strong>{completedCount}/{moduleCount}</strong>
          <span>your local progress</span>
        </div>
        <div>
          <strong>12 mo</strong>
          <span>elite track path</span>
        </div>
      </section>

      <section className="pillars-section">
        {pillars.map((pillar) => (
          <div className="pillar-card" key={pillar}>
            <ShieldCheck size={20} />
            <h3>{pillar}</h3>
          </div>
        ))}
      </section>

      <MarketIndexCard />

      <section className="curriculum-highlight" id="curriculum">
        <div className="section-heading">
          <p className="eyebrow">Core Curriculum</p>
          <h2>The most important systems from the program.</h2>
        </div>
        <div className="featured-grid">
          {featuredModules.map((module) => (
            <article key={module.id}>
              <span>Module {module.number}</span>
              <h3>{module.title}</h3>
              <p>{firstSection(module, "Objective")?.body[0]}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="results-section" id="results">
        <div className="section-heading">
          <p className="eyebrow">Student Outcomes</p>
          <h2>Testimonials and tweet-style wins.</h2>
        </div>
        <div className="testimonial-grid">
          {testimonials.map((item) => (
            <article className="testimonial-card" key={item.name}>
              <div className="stars">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star size={16} fill="currentColor" key={index} />
                ))}
              </div>
              <p>{item.result}</p>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </article>
          ))}
        </div>
        <div className="tweet-grid">
          {tweetCards.map((tweet) => (
            <article className="tweet-card" key={tweet.handle}>
              <div>
                <MessageSquareText size={18} />
                <strong>{tweet.handle}</strong>
              </div>
              <p>{tweet.text}</p>
              <span>{tweet.metric}</span>
            </article>
          ))}
        </div>
      </section>

      <CryptoCheckout />
    </div>
  );
}

function Quiz({ module }: { module: CourseModule }) {
  const topics = moduleTopics(module);
  const answer = topics[0] ?? firstSection(module, "Objective")?.body[0] ?? module.title;
  const options = [answer, "Motivational trading signals", "Unverified market rumors"].filter(Boolean).slice(0, 3);
  const [selected, setSelected] = useState("");

  return (
    <section className="panel quiz-panel">
      <div className="panel-title">
        <ClipboardCheck size={18} />
        <h3>Knowledge Check</h3>
      </div>
      <p>Which concept belongs to this module?</p>
      <div className="option-grid">
        {options.map((option) => {
          const isCorrect = option === answer;
          const isSelected = selected === option;
          return (
            <button
              className={`quiz-option ${isSelected ? "selected" : ""} ${isSelected && isCorrect ? "correct" : ""}`}
              key={option}
              onClick={() => setSelected(option)}
            >
              {option}
            </button>
          );
        })}
      </div>
      {selected && (
        <p className={selected === answer ? "quiz-result good" : "quiz-result"}>
          {selected === answer ? "Correct. Continue to the lab task." : `Review the module topics. The correct answer is ${answer}.`}
        </p>
      )}
    </section>
  );
}

function SectionBlock({ section }: { section: CourseSection }) {
  return (
    <section className="content-section">
      <h3>{section.title}</h3>
      {section.body.length > 1 ? (
        <ul>
          {section.body.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>{section.body[0]}</p>
      )}
    </section>
  );
}

function LessonPath({ module }: { module: CourseModule }) {
  const topics = moduleTopics(module);
  const objective = firstSection(module, "Objective")?.body[0] ?? "Build a professional workflow from this module.";
  const lessons = topics.length ? topics : [objective];

  return (
    <section className="lesson-path">
      <div className="panel-title">
        <BookOpen size={18} />
        <h3>Lesson Path</h3>
      </div>
      <div className="lesson-list">
        {lessons.map((lesson, index) => (
          <div className="lesson-item" key={`${module.id}-${lesson}`}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <strong>{lesson}</strong>
              <small>{index === 0 ? "Core concept" : index === lessons.length - 1 ? "Applied synthesis" : "Practice block"}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CourseOS({
  completed,
  toggle,
}: {
  completed: string[];
  toggle: (id: string) => void;
}) {
  const { meta, modules, semesters } = course;
  const [activeId, setActiveId] = useState(modules[0]?.id);
  const [semesterFilter, setSemesterFilter] = useState("All");
  const [query, setQuery] = useState("");
  const activeModule = modules.find((module) => module.id === activeId) ?? modules[0];

  const filteredModules = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return modules.filter((module) => {
      const matchesSemester = semesterFilter === "All" || module.semester === semesterFilter;
      const haystack = `${module.title} ${module.semester} ${module.sections
        .flatMap((section) => [section.title, ...section.body])
        .join(" ")}`.toLowerCase();
      return matchesSemester && (!needle || haystack.includes(needle));
    });
  }, [modules, query, semesterFilter]);

  const exercises = moduleExercise(activeModule);
  const deliverables = moduleDeliverables(activeModule);

  return (
    <section className="course-shell" id="course-os">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">
            <LineChart size={22} />
          </div>
          <div>
            <span>AI Trading Institute</span>
            <strong>Course OS</strong>
          </div>
        </div>

        <label className="search-box">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search curriculum" />
        </label>

        <div className="filter-row">
          <button className={semesterFilter === "All" ? "active" : ""} onClick={() => setSemesterFilter("All")}>
            All
          </button>
          {semesters.map((semester) => (
            <button
              className={semesterFilter === semester ? "active" : ""}
              key={semester}
              onClick={() => setSemesterFilter(semester)}
            >
              {semester.replace("SEMESTER ", "S")}
            </button>
          ))}
        </div>

        <nav className="module-list" aria-label="Course modules">
          {filteredModules.map((module) => (
            <button
              className={`module-link ${activeModule.id === module.id ? "current" : ""}`}
              key={module.id}
              onClick={() => setActiveId(module.id)}
            >
              <span className={completed.includes(module.id) ? "done module-number" : "module-number"}>
                {completed.includes(module.id) ? <Check size={14} /> : module.number ?? "B"}
              </span>
              <span>
                <small>{module.semester}</small>
                {module.title}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="workspace">
        <div className="course-intro">
          <p className="eyebrow">Interactive Course OS</p>
          <h2>Preview the full curriculum, labs, deliverables, and progress tracking.</h2>
          <p>{meta.positioning.at(-2)}</p>
        </div>

        <div className="learning-layout" id="module-content">
          <article className="module-detail">
            <div className="module-header">
              <div>
                <p className="eyebrow">{activeModule.semester}</p>
                <h2>
                  {activeModule.number ? `Module ${activeModule.number}: ` : ""}
                  {activeModule.title}
                </h2>
              </div>
              <button className="complete-button" onClick={() => toggle(activeModule.id)}>
                {completed.includes(activeModule.id) ? <Check size={18} /> : <ListChecks size={18} />}
                {completed.includes(activeModule.id) ? "Completed" : "Mark Complete"}
              </button>
            </div>

            <div className="content-grid">
              {activeModule.sections.map((section) => (
                <SectionBlock section={section} key={`${activeModule.id}-${section.title}`} />
              ))}
            </div>

            <LessonPath module={activeModule} />
          </article>

          <aside className="lab-column">
            <section className="panel">
              <div className="panel-title">
                <Target size={18} />
                <h3>Applied Lab</h3>
              </div>
              <ul className="compact-list">
                {(exercises.length ? exercises : ["Document your assumptions", "Build a repeatable workflow"]).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <div className="panel-title">
                <BookOpen size={18} />
                <h3>Submission</h3>
              </div>
              <ul className="compact-list">
                {(deliverables.length ? deliverables : ["Complete the module worksheet"]).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <Quiz module={activeModule} />
          </aside>
        </div>

        <section className="bottom-grid">
          <div className="panel">
            <div className="panel-title">
              <BrainCircuit size={18} />
              <h3>Certifications</h3>
            </div>
            <div className="pill-list">
              {meta.certifications.map((certification) => (
                <span key={certification}>{certification}</span>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-title">
              <Trophy size={18} />
              <h3>Tracks</h3>
            </div>
            <div className="pricing-list">
              {meta.pricing.map((track) => (
                <div key={track.title}>
                  <strong>{track.title}</strong>
                  <span>{track.body[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </section>
    </section>
  );
}

function App() {
  const { modules } = course;
  const { completed, toggle } = useProgress();

  return (
    <main className="app">
      <LandingPage completedCount={completed.length} moduleCount={modules.length} />
      <CourseOS completed={completed} toggle={toggle} />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
