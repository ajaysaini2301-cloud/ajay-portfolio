import { SERVICES } from "../../data/services";
import Icon from "../../components/Icons";
import Reveal from "../../components/Reveal";

export default function Services({ onDiscuss }) {
  return <section id="services" className="section"><Reveal className="container">
    <header className="section-heading"><p className="eyebrow">Services</p><h2>Solutions for the way your business works</h2>
      <p>Individuals, startups, clinics, shops, factories and businesses can discuss a digital requirement. Each service is scoped to the project after we understand what you need.</p></header>
    <div className="grid service-grid">{SERVICES.map((service) => <article className="card service-card" key={service.name}>
      <span className="service-icon"><Icon name={service.icon} /></span><h3>{service.name}</h3>
      <p>{service.description}</p>
      <button className="text-link" type="button" onClick={() => onDiscuss(service.name)}>Discuss this service <Icon name="arrow" size={16} /></button>
    </article>)}</div>
  </Reveal></section>;
}
