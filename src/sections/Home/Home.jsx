import Icon from "../../components/Icons";

const chips = [["website", "Websites"], ["webapp", "Web apps"], ["automation", "Automation"], ["agent", "AI & chatbots"]];

export default function Home() {
  return <section id="home" className="hero"><div className="hero-glow" aria-hidden="true" /><div className="container hero-grid">
    <div className="hero-text"><p className="eyebrow eyebrow--light">Business Solutions · AJAY SAINI</p>
      <h1>Your Business.<br /><span>Our Digital Solutions.</span></h1>
      <p className="hero-copy">Get websites, custom software, web applications, AI solutions, automation and technical support for your business or personal requirements.</p>
      <div className="hero-actions"><a className="button" href="#solutions">Explore Solutions <Icon name="arrow" size={18} /></a><a className="button button--ghost" href="#contact">Discuss Your Project</a></div>
    </div>
    <div className="hero-art" role="img" aria-label="Illustration of a business dashboard with connected digital solutions">
      <div className="mock">
        <div className="mock-bar"><i /><i /><i /><span>yourbusiness.com</span></div>
        <div className="mock-body">
          <div className="mock-side"><b /><b /><b /><b /></div>
          <div className="mock-main"><div className="mock-cards"><u /><u /><u /></div>
            <svg viewBox="0 0 220 80" className="mock-chart" preserveAspectRatio="none"><path d="M0 62 C30 58 40 30 70 36 S120 66 150 38 S200 14 220 20" fill="none" stroke="#38bdf8" strokeWidth="3" /><path d="M0 62 C30 58 40 30 70 36 S120 66 150 38 S200 14 220 20 V80 H0Z" fill="url(#g)" opacity=".35" /><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38bdf8" /><stop offset="1" stopColor="#38bdf8" stopOpacity="0" /></linearGradient></defs></svg>
          </div>
        </div>
      </div>
      <div className="float float--a"><Icon name="chatbot" size={20} /> Chatbot</div>
      <div className="float float--b"><Icon name="api" size={20} /> API</div>
      <div className="float float--c"><Icon name="automation" size={20} /> Automation</div>
    </div>
  </div>
  <ul className="container hero-chips">{chips.map(([icon, label]) => <li key={label}><Icon name={icon} size={18} />{label}</li>)}</ul></section>;
}
