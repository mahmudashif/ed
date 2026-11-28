import Link from "next/link";
import { ArrowRight, Activity, CalendarCheck, FileHeart, ShieldCheck, UsersRound } from "lucide-react";

const highlights = [
  { icon: UsersRound, title: "Patient records", body: "Keep patient profiles and visit history organized in one private workspace." },
  { icon: FileHeart, title: "Clinical continuity", body: "Create a new visit entry each time, so previous medical history stays intact." },
  { icon: ShieldCheck, title: "Built for privacy", body: "Doctor-owned records, protected sign-in, and server-side access checks." },
  { icon: CalendarCheck, title: "Your practice, clearer", body: "Spend less time looking for records and more time with the people you care for." },
];

export default function Home() {
  return (
    <main className="landing">
      <header className="landing-nav">
        <Link className="brand" href="/"><span className="brand-mark"><Activity size={21} strokeWidth={2.5} /></span><span>doctor<span className="brand-accent">hub</span><small>Practice management</small></span></Link>
        <nav><a href="#features">Features</a><a href="#about">About</a><Link href="/login">Sign in</Link><Link className="button button-primary nav-cta" href="/register">Get started <ArrowRight size={16} /></Link></nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A calmer way to run your practice</div>
          <h1>Better care starts with <span>clearer records.</span></h1>
          <p>One thoughtful workspace for your patients, visits, and day-to-day practice — designed for doctors in Bangladesh.</p>
          <div className="hero-actions"><Link href="/register" className="button button-primary">Create your free account <ArrowRight size={17} /></Link><Link href="/login" className="button button-secondary">Sign in</Link></div>
          <div className="hero-trust"><ShieldCheck size={17} /><span>Private by design</span><i /> <span>Doctor-controlled records</span></div>
        </div>
        <div className="hero-art" aria-label="Illustration of the DoctorHub patient dashboard">
          <div className="art-glow" />
          <div className="art-card art-main">
            <div className="art-top"><div><span className="art-label">YOUR PRACTICE</span><strong>Good morning, Doctor</strong></div><div className="art-date">Today <span>⌄</span></div></div>
            <div className="art-stats"><div><span>Total patients</span><strong>—</strong><small>Build your records, one visit at a time</small></div><div><span>Today&apos;s visits</span><strong>—</strong><small>Your schedule at a glance</small></div></div>
            <div className="art-chart-title"><span>Patient activity</span><span>Last 6 months</span></div>
            <svg className="art-chart" viewBox="0 0 430 112" role="img" aria-label="Decorative patient activity chart">
              <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#31b9a2" stopOpacity=".2" /><stop offset="1" stopColor="#31b9a2" stopOpacity="0" /></linearGradient></defs>
              <path d="M5 87 C38 84 39 61 74 68 S113 76 145 52 S190 65 219 41 S258 60 290 33 S333 42 356 25 S399 31 425 8 L425 112 L5 112Z" fill="url(#chartFill)" />
              <path d="M5 87 C38 84 39 61 74 68 S113 76 145 52 S190 65 219 41 S258 60 290 33 S333 42 356 25 S399 31 425 8" fill="none" stroke="#20a990" strokeWidth="3" strokeLinecap="round" />
              <circle cx="356" cy="25" r="5" fill="#fff" stroke="#20a990" strokeWidth="3" />
            </svg>
            <div className="art-months"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span></div>
          </div>
          <div className="art-note"><span className="art-note-icon"><FileHeart size={17} /></span><span><strong>Visit history, preserved</strong><small>Each appointment adds a new record</small></span><span className="art-check">✓</span></div>
          <div className="art-sparkle">✳</div>
        </div>
      </section>
      <section className="landing-proof"><span>MADE FOR THE WAY YOU PRACTICE</span><strong><ShieldCheck size={17} /> Private patient records</strong><strong><Activity size={17} /> Clear visit timelines</strong><strong><UsersRound size={17} /> Your own patient list</strong></section>
      <section className="feature-section" id="features">
        <div className="section-intro"><span className="eyebrow">A PRACTICE TOOL THAT FEELS HUMAN</span><h2>Less admin in the way.<br /><span>More care where it counts.</span></h2><p>Simple, purposeful tools that help keep your practice organized without getting in the way of care.</p></div>
        <div className="feature-grid">{highlights.map(({ icon: Icon, title, body }) => <article className="feature-card" key={title}><span className="feature-icon"><Icon size={21} /></span><h3>{title}</h3><p>{body}</p></article>)}</div>
      </section>
      <section className="landing-bottom" id="about"><div><span className="eyebrow">DOCTORHUB · BANGLADESH</span><h2>Your practice deserves a little more <span>peace of mind.</span></h2></div><Link className="button button-primary" href="/register">Get started <ArrowRight size={16} /></Link></section>
      <footer className="landing-footer"><Link className="brand" href="/"><span className="brand-mark"><Activity size={18} /></span><span>doctor<span className="brand-accent">hub</span></span></Link><span>Thoughtful tools for better organized care.</span><span>© DoctorHub</span></footer>
    </main>
  );
}
