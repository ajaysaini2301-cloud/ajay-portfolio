import { SERVICES } from "../../data/services";
import Icon from "../../components/Icons";
import Reveal from "../../components/Reveal";

export default function Solutions({ onDiscuss }) {
  return <section id="solutions" className="section section--soft"><Reveal className="container">
    <header className="section-heading"><p className="eyebrow">Our Solutions</p><h2>Choose a starting point</h2>
      <p>These are solution areas to discuss. Availability, scope and the right approach depend on your project requirements.</p></header>
    <div className="grid solution-grid">{SERVICES.map((service) => <article className="card solution-card" key={service.name}>
      <div className="solution-head"><span className="service-icon service-icon--sm"><Icon name={service.icon} size={20} /></span><h3>{service.name}</h3></div>
      <ul className="solution-list">{service.items.map((item) => <li key={item}><button type="button" onClick={() => onDiscuss(service.name, item)}>{item}</button></li>)}</ul>
    </article>)}</div>
  </Reveal></section>;
}
