const CATEGORIES = [
  {
    title: "Website & Online Presence",
    problem: "Build or improve the online home where customers discover and contact your business.",
    problems: ["My business does not have a website.", "I need an online store or landing page.", "My existing website needs improvement."],
    solutions: ["Business Website", "E-commerce Website", "Landing Page", "Portfolio Website", "Website Redesign", "Website Maintenance"],
    benefits: "A clearer online presence, easier customer discovery, and a site built around your goals.",
  },
  {
    title: "Business Management",
    problem: "Bring everyday records and operations into a tool that fits how your business works.",
    problems: ["I cannot manage customer records efficiently.", "I need billing and invoice management.", "I want to manage inventory centrally."],
    solutions: ["Customer Management Software", "Billing Software", "Inventory Management", "CRM Systems", "Custom Management Software"],
    benefits: "More organized records and a consistent way to manage routine business information.",
  },
  {
    title: "WhatsApp & Communication Automation",
    problem: "Reduce repetitive customer messages with workflows for reminders and follow-ups.",
    problems: ["I manually send appointment or payment reminders.", "I want automated customer follow-ups.", "I need WhatsApp notifications."],
    solutions: ["WhatsApp Automation", "Appointment Reminders", "Payment Reminders", "Customer Follow-up Automation", "Notification Systems"],
    benefits: "More consistent communication and less manual effort for recurring messages.",
  },
  {
    title: "AI Chatbots & AI Agents",
    problem: "Explore AI support for common customer questions and selected business tasks.",
    problems: ["I cannot respond to customers all the time.", "I need automated customer support.", "I want an AI assistant on my website or for business operations."],
    solutions: ["Website AI Chatbot", "WhatsApp AI Chatbot", "AI Customer Support Agent", "Custom AI Agent", "AI Integration"],
    benefits: "A practical way to make information and support available through digital channels.",
  },
  {
    title: "Business Workflow Automation",
    problem: "Connect repeated tasks, data, and reports across the tools your business already uses.",
    problems: ["I repeat the same tasks every day.", "I manually manage data or reports.", "My business applications do not communicate."],
    solutions: ["Workflow Automation", "Data Automation", "Email Automation", "Automated Reports", "Third-party API Integration"],
    benefits: "Fewer repetitive handoffs and more consistent movement of business information.",
  },
  {
    title: "Website & Business Audit",
    problem: "Review your current website and online presence to identify useful next steps.",
    problems: ["My website is slow or has SEO issues.", "My business has poor online visibility.", "I want to understand website performance."],
    solutions: ["Website Audit", "SEO Analysis", "Website Performance Analysis", "Digital Presence Audit"],
    benefits: "A clearer view of potential improvements and priorities for your digital presence.",
  },
];

function Solutions({ onDiscuss }) {
  return (
    <section id="find-solutions" className="solutions" aria-labelledby="solutions-title">
      <style>{`
        .solutions,.solutions *{box-sizing:border-box}.solutions{padding:88px 24px;background:#f7faf2;color:#171717;scroll-margin-top:var(--nav-height,72px)}
        .solutions__container{max-width:1152px;margin:auto}.solutions__header{max-width:680px;margin:0 0 36px}.solutions__eyebrow{margin:0 0 12px;color:#4d7c0f;font-size:.8rem;font-weight:800;letter-spacing:2px;text-transform:uppercase}.solutions__title{margin:0 0 12px;font-size:clamp(1.8rem,4vw,2.7rem);line-height:1.15;letter-spacing:-.04em}.solutions__intro{margin:0;color:#52525b;line-height:1.7}
        .solutions__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.solutions__card{padding:24px;background:#fff;border:1px solid #e5eadc;border-radius:18px;box-shadow:0 8px 24px #17171708}.solutions__card h3{margin:0 0 10px;font-size:1.18rem}.solutions__problem{margin:0 0 18px;color:#52525b;line-height:1.65}.solutions__label{margin:18px 0 8px;font-size:.78rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#4d7c0f}.solutions__list{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}.solutions__list li{padding:7px 10px;border:1px solid #e5eadc;border-radius:999px;font-size:.84rem;color:#3f3f46}.solutions__benefit{margin:0;color:#52525b;line-height:1.6}.solutions__button{display:inline-flex;margin-top:20px;padding:11px 18px;border:0;border-radius:999px;background:#84cc16;color:#171717;font:inherit;font-size:.9rem;font-weight:700;text-decoration:none;cursor:pointer}.solutions__button:hover,.solutions__button:focus-visible{background:#65a30d}.solutions__button:focus-visible{outline:2px solid #4d7c0f;outline-offset:3px}
        @media(max-width:700px){.solutions{padding:64px 20px}.solutions__grid{grid-template-columns:1fr}.solutions__card{padding:21px}}
        @media(prefers-reduced-motion:reduce){.solutions *{scroll-behavior:auto}}
      `}</style>
      <div className="solutions__container">
        <header className="solutions__header">
          <p className="solutions__eyebrow">Find Solutions</p>
          <h2 id="solutions-title" className="solutions__title">What would you like to solve?</h2>
          <p className="solutions__intro">Start with the challenge you are facing. Explore practical options, then tell me what would help your business.</p>
        </header>
        <div className="solutions__grid">
          {CATEGORIES.map((category) => (
            <article className="solutions__card" key={category.title}>
              <h3>{category.title}</h3>
              <p className="solutions__problem">{category.problem}</p>
              <p className="solutions__label">You might be thinking</p>
              <ul className="solutions__list">{category.problems.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="solutions__label">Possible solutions</p>
              <ul className="solutions__list">{category.solutions.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="solutions__label">Potential benefits</p>
              <p className="solutions__benefit">{category.benefits}</p>
              <button className="solutions__button" type="button" onClick={() => onDiscuss(category.title)}>Discuss Your Problem</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Solutions;
