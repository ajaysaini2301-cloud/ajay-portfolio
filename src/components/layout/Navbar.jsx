import { useEffect, useState } from "react";

const links = [["Home", "#home"], ["Services", "#services"], ["Our Solutions", "#solutions"], ["About", "#about"], ["Contact", "#contact"]];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 10); onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll); }, []);
  return <header className={scrolled ? "site-header is-scrolled" : "site-header"}><nav className="container nav-wrap" aria-label="Main navigation">
    <a className="brand" href="#home" onClick={() => setOpen(false)}>AJAY <span>SAINI</span></a>
    <button className="nav-toggle" type="button" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? "×" : "☰"}</button>
    <ul className={open ? "nav-links is-open" : "nav-links"}>{links.map(([label, href]) => <li key={href}><a href={href} onClick={() => setOpen(false)}>{label}</a></li>)}<li><a className="button" href="#contact" onClick={() => setOpen(false)}>Get a Quote</a></li></ul>
  </nav></header>;
}
