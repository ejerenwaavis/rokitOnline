import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CountUp from 'react-countup';

const challenges = [
  { num: '01', title: 'Limited budgets, unlimited expectations', body: 'Donors and stakeholders expect professional materials. In-house design rarely meets that bar, and traditional agencies price you out of the conversation.' },
  { num: '02', title: "Campaign windows that don't forgive delays", body: 'A campaign banner that arrives the day after the event is worthless. Time-sensitive communications demand a partner who treats deadlines as non-negotiable.' },
  { num: '03', title: 'Inconsistent identity across materials', body: "When every flyer looks different, trust erodes. Stakeholders, beneficiaries, and donors notice an organisation that hasn't taken its brand seriously." },
  { num: '04', title: 'Grant proposals that should do more work', body: "Written content alone doesn't win grants. Clearly structured proposals and pitch decks communicate credibility before a single word is read." },
];

const solutions = [
  { num: '01', title: 'Budget-intelligent pricing', body: 'Tiered packages built specifically around NGO operational realities — lean, high-impact, never compromised.' },
  { num: '02', title: '48-hour production pipeline', body: 'Our dedicated print floor and in-house design team mean campaign-critical materials are never waiting in a queue.' },
  { num: '03', title: 'One brand, every medium', body: 'From roll-up banners to your website, every touchpoint follows a unified visual language that builds trust at scale.' },
  { num: '04', title: 'Proposal & report design that persuades', body: 'We transform impact data and narrative into visual documents that move funding committees to act.' },
];

const services = [
  { title: 'Campaign Banners & Prints', body: 'Large format prints for awareness drives, community events, and fundraising campaigns — sized for streets and stages.' },
  { title: 'Brand Identity', body: 'Logos, colour systems, and brand guidelines rooted in your mission — built to outlast any single campaign.' },
  { title: 'Grant & Proposal Design', body: 'Professionally structured documents and pitch decks that present impact data with authority.' },
  { title: 'Exhibition & Event Materials', body: 'Roll-up banners, pull-up stands, and outdoor materials for conferences, outreach, and donor events.' },
  { title: 'Annual Reports & Collateral', body: "Impact reports, brochures, and factsheets designed to tell your year's story with clarity." },
  { title: 'Web Presence', body: 'Clean, fast websites built to communicate your mission, receive donations, and grow your supporter base.' },
];

const stats = [
  { end: 40, suffix: '+', label: 'NGO & Non-Profit Clients' },
  { end: 200, suffix: '+', label: 'Campaign Prints Delivered' },
  { end: 48, suffix: 'hr', label: 'Average Turnaround' },
  { end: 100, suffix: '%', label: 'On-Time Delivery Rate' },
];

const industries = [
  'Environmental Conservation', 'Education & Literacy', 'Healthcare & Wellbeing',
  'Human Rights', 'Community Development', 'Youth Empowerment',
  'Religious Institutions', "Women's Empowerment", 'Food Security',
  'Disability Advocacy', 'Arts & Culture', 'Refugee Support',
];

export default function SolutionNGO() {
  return (
    <>
      <Helmet>
        <title>Creative Solutions for NGOs — rOKIt</title>
        <meta name="description" content="rOKIt delivers professional print, branding, and design solutions for NGOs and non-profit organisations." />
      </Helmet>

      <div className="font-body text-paper bg-night">
        {/* Hero */}
        <section className="mx-auto max-w-site px-gutter py-section border-b border-paper/15">
          <p className="section-label">Solutions · Non-Governmental Organisations</p>
          <h1 className="mt-7 max-w-[14ch] font-display text-[clamp(3rem,8vw,7rem)] leading-none text-paper">
            Your Mission <span className="text-signal">Deserves</span> to Be Seen.
          </h1>
          <p className="mt-8 max-w-[60ch] text-lg leading-relaxed text-paper/70">
            NGOs carry the world’s most important messages — yet too often those messages are under-resourced and overlooked. rOKIt builds brand, communication, digital, and print systems around your budget, timeline, and cause.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/start-a-project" className="action-link min-h-12 bg-signal px-7 font-semibold text-night hover:bg-paper">
              Start a Conversation <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/work" className="action-link min-h-12 border border-paper/30 px-7 text-paper hover:border-signal hover:text-signal">
              See Made by rOKIt <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Challenges (Paper Band) */}
        <section className="bg-paper text-night">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label !text-night/60">We Understand Your World</p>
            <h2 className="mt-5 max-w-[16ch] font-display text-4xl md:text-5xl">Four things every NGO knows too well.</h2>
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

        {/* Response (Surface Band) */}
        <section className="bg-surface border-y border-paper/15">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label">The rOKIt Response</p>
            <h2 className="mt-5 max-w-[16ch] font-display text-4xl md:text-5xl text-paper">Built to answer every challenge.</h2>
            <div className="mt-12 grid sm:grid-cols-2 border-t border-paper/15">
              {solutions.map((s) => (
                <div key={s.num} className="border-b border-paper/15 py-8 sm:odd:pr-8 sm:even:pl-8 sm:odd:border-r">
                  <span className="text-xs text-signal">{s.num}</span>
                  <h3 className="mt-4 font-display text-2xl text-paper">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="mx-auto max-w-site px-gutter py-section border-b border-paper/15">
          <p className="section-label">Capabilities</p>
          <h2 className="mt-5 font-display text-4xl md:text-5xl text-paper">Built for NGO needs.</h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <div key={s.title} className="border border-paper/15 bg-surface p-7">
                <div className="w-6 h-px bg-signal mb-5" />
                <h3 className="font-display text-xl text-paper">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Numbers */}
        <section className="bg-paper text-night">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label !text-night/60">The Numbers</p>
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
            <div className="mt-14">
              <p className="section-label !text-night/60">Sectors Supported</p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {industries.map((ind) => (
                  <span key={ind} className="border border-night/25 px-3.5 py-2 text-xs uppercase text-night">
                    {ind}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t-2 border-signal">
          <div className="mx-auto max-w-site px-gutter py-section">
            <p className="section-label">Ready When You Are</p>
            <h2 className="mt-5 max-w-[16ch] font-display text-4xl md:text-6xl text-paper">
              Your cause is worth <span className="text-signal">fighting for clearly.</span>
            </h2>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/start-a-project" className="action-link min-h-12 bg-signal px-7 font-semibold text-night hover:bg-paper">
                Start a Project <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link to="/portal/quotes/new" className="action-link min-h-12 border border-paper/30 px-7 text-paper hover:border-signal hover:text-signal">
                Request a Quote <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
