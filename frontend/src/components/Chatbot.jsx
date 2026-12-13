import { useState } from "react";
import Icon from "./Icons";
import { SERVICES } from "../data/services";

export default function Chatbot({ onDiscuss }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [projectType, setProjectType] = useState("");
  const chooseService = (service) => { setSelected(service); setProjectType(service.name === "Something Else" ? "Something else" : ""); };
  return <>
    {open && <aside className="chat-panel" aria-label="Service guide"><div className="chat-head"><strong><Icon name="chat" size={18} /> Find a solution</strong><button type="button" aria-label="Close service guide" onClick={() => setOpen(false)}>×</button></div>
      <div className="chat-body"><p>Hello! What type of service are you looking for?</p>
        {selected && <div className="chat-message"><strong>{selected.name}</strong><br />{selected.name === "Something Else" ? "Tell us what you have in mind and we’ll discuss it with you." : `Discuss options such as ${selected.items.slice(0, 3).join(", ")}.`}</div>}
        <div className="chat-options">{SERVICES.map((service) => <button key={service.name} type="button" onClick={() => chooseService(service)}>{service.name}</button>)}
          <button type="button" onClick={() => chooseService({ name: "Something Else" })}>Something Else</button>
          {selected?.items?.map((item) => <button key={item} type="button" onClick={() => setProjectType(item)}>{item}</button>)}
          {selected && projectType && <button type="button" onClick={() => { onDiscuss(selected.name, projectType); setOpen(false); }}>Continue to Contact Form</button>}
          <a href="https://wa.me/917014015155" target="_blank" rel="noreferrer">Contact on WhatsApp</a>
        </div>
      </div>
    </aside>}
    <button className="chat-launch" type="button" aria-label={open ? "Close service guide" : "Open service guide"} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="chat" size={26} /></button>
  </>;
}
