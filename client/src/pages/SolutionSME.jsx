import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CountUp from 'react-countup';

const challenges = [
  { num: '01', title: 'Looking smaller than you are', body: 'Customers make split-second judgements. An inconsistent brand communicates that your business is not yet serious — even when your product is exceptional.' },
  { num: '02', title: 'Competing with brands who out-spend you', body: 'Larger competitors invest in visual presence as standard. When materials look dated, the perception gap widens.' },
  { num: '03', title: 'Inconsistency across touchpoints', body: "Your logo on a business card, your banner at an event, your website — when these don't feel like one brand, every interaction loses trust." },
  { num: '04', title: 'No time for creative in-house', body: "You're running a business. Sourcing design, briefing printers, and managing revisions belongs with a dedicated partner." },
];

const outcomes = [
  { service: 'Brand Identity', outcome: 'Win customers before the first conversation', body: 'A logo, colour system, and identity guide that positions you as credible and distinctive.' },
  { service: 'Large Format Prints', outcome: 'Own the room before you enter it', body: 'Billboards, wraps, and outdoor prints that make your physical presence impossible to ignore.' },
  { service: 'Roll-Up Banners', outcome: 'Look like the market leader at every event', body: 'Portable, production-ready stands for trade shows, pop-ups, pitches, and retail.' },
  { service: 'Web Design', outcome: 'Turn visitors into customers, consistently', body: 'A fast, conversion-focused website presenting your offer clearly 24/7.' },
  { service: 'Marketing Collateral', outcome: 'Leave something worth keeping', body: 'Business cards, brochures, and packaging designed to be kept and acted on.' },
  { service: 'Idea Creation', outcome: 'Strategic clarity when direction is unclear', body: 'Brand strategy, concept development, and messaging frameworks that align your team.' },
];

const growth = [
  { phase: 'Phase 01', title: 'Foundation', items: ['Logo & brand identity', 'Colour system', 'Business cards & stationery'], caption: 'The signal you send before you speak.' },
  { phase: 'Phase 02', title: 'Presence', items: ['Outdoor & large format', 'Roll-up banners', 'Event & exhibition materials'], caption: 'Claim your space in the market.' },
  { phase: 'Phase 03', title: 'Digital', items: ['Website design', 'Social media graphics', 'Digital campaign assets'], caption: 'Extend your reach beyond the physical.' },
  { phase: 'Phase 04', title: 'Retention', items: ['Brochures & catalogues', 'Packaging design', 'Ongoing brand management'], caption: 'Turn customers into advocates.' },
];

const stats = [
  { end: 300, suffix: '+', label: 'SME Clients Served' },
  { end: 5000, suffix: '+', label: 'Print Jobs Delivered' },
  { end: 18, suffix: '+', label: 'Years Operating' },
  { end: 24, suffix: 'hr', label: 'Quote Turnaround' },
];

export default function SolutionSME() {
  return (
    <>
      <Helmet>
        <title>Creative Solutions for SMEs — rOKIt</title>
        <meta name="description" content="rOKIt helps small and medium businesses achieve enterprise-quality branding, print, and web design." />
      </Helmet>

      <div className="font-body text-paper bg-night">
        {/* Hero */}
        <section className="mx-auto max-w-site px-gutter py-section border-b border-paper/15">
          <p className="section-label">Solutions · Small &amp; Medium Enterprises</p>
          <h1 className="mt-7 max-w-[14ch] font-display text-[clamp(3rem,8vw,7rem)] leading-none text-paper">
            You Built Something Real. <span className="text-signal">Now Own the Room.</span>
          </h1>
          <p className="mt-8 max-w-[60ch] text-lg leading-relaxed text-paper/70">
            The gap between where your business is and where it could be is rarely about product quality. It is almost always about how you are perceived.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/start-a-project" className="action-link min-h-12 bg-signal px-7 font-semibold text-night hover:bg-paper">
              Build My Brand <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/work" className="action-link min-h-12 border border-paper/30 px-7 text-paper hover:border-signal hover:text-signal">
              See Made by rOKIt <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Challenges (Paper Band) */}
        <section className="bg-paper text-night">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label !text-night/60">The SME Reality</p>
            <h2 className="mt-5 max-w-[18ch] font-display text-4xl md:text-5xl">Four things holding great businesses back.</h2>
            <div className="mt-12 grid sm:grid-cols-2 border-t border-night/20">
              {challenges.map((c) => (
                <div key={c.num} className="border-b border-night/20 py-8 sm:odd:pr-8 sm:even:pl-8 sm:odd:border-r">
                  <span className="text-xs text-signal">{c.num}</span>
                  <h3 className="mt-4 font-display text-2xl text-night">{c.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-night/70">{c.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Outcomes */}
        <section className="mx-auto max-w-site px-gutter py-section border-b border-paper/15">
          <p className="section-label">What We Build For You</p>
          <h2 className="mt-5 font-display text-4xl md:text-5xl text-paper">Services built around business outcomes.</h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {outcomes.map((o) => (
              <div key={o.service} className="border border-paper/15 bg-surface p-7">
                <p className="text-[11px] uppercase text-signal">{o.service}</p>
                <h3 className="mt-3 font-display text-xl text-paper">{o.outcome}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral">{o.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Growth Journey */}
        <section className="bg-surface border-b border-paper/15">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label">The Growth Journey</p>
            <h2 className="mt-5 font-display text-4xl md:text-5xl text-paper">We grow with you, phase by phase.</h2>
            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 border-t border-paper/15">
              {growth.map((g) => (
                <div key={g.phase} className="border-b lg:border-r last:lg:border-r-0 border-paper/15 p-6">
                  <span className="text-xs uppercase text-signal">{g.phase}</span>
                  <h3 className="mt-3 font-display text-2xl text-paper">{g.title}</h3>
                  <ul className="mt-4 space-y-2 text-sm text-paper/75">
                    {g.items.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                  <p className="mt-5 font-display text-xs italic text-neutral">{g.caption}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats (Paper Band) */}
        <section className="bg-paper text-night">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label !text-night/60">Proven at Scale</p>
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-y border-night/20">
              {stats.map((s) => (
                <div key={s.label} className="py-8 px-4 border-r last:border-r-0 border-night/20">
                  <p className="font-display text-4xl md:text-6xl text-night">
                    <CountUp end={s.end} suffix={s.suffix} enableScrollSpy scrollSpyOnce duration={2} />
                  </p>
                  <p className="mt-3 text-xs uppercase text-night/65">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t-2 border-signal">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label">Let’s Build Something</p>
            <h2 className="mt-5 max-w-[16ch] font-display text-4xl md:text-6xl text-paper">
              Your business deserves <span className="text-signal">to be seen at its best.</span>
            </h2>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/start-a-project" className="action-link min-h-12 bg-signal px-7 font-semibold text-night hover:bg-paper">
                Start a Project <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/portal/quotes/new" className="action-link min-h-12 border border-paper/30 px-7 text-paper hover:border-signal hover:text-signal">
                Get a Quote <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
