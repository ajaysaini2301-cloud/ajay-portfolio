const steps = [
  ["Choose your service", "Browse the solution areas and choose a starting point."],
  ["Share your requirement", "Tell us about your goal using the short inquiry form."],
  ["Discuss the project", "Clarify the requirement, priorities and any open questions."],
  ["Review the proposed solution", "Go through the suggested scope and delivery approach."],
  ["Approve and start", "Agree on the scope, timeline and terms before work begins."],
  ["Delivery and support", "Review the completed work and discuss any agreed support."]
];

import Reveal from "../../components/Reveal";

export default function Process() {
  return <section id="process" className="section section--soft"><Reveal className="container">
    <header className="section-heading"><p className="eyebrow">How it works</p><h2>A clear path from idea to delivery</h2>
      <p>We agree on what is needed and the terms before a project begins.</p></header>
    <div className="grid steps">{steps.map(([title, detail]) => <article className="card step" key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div>
  </Reveal></section>;
}
