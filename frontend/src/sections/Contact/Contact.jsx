import { useEffect, useState } from "react";
import Reveal from "../../components/Reveal";
import { SERVICES } from "../../data/services";

const endpoint = import.meta.env.VITE_CONTACT_API_URL || (import.meta.env.DEV ? "http://127.0.0.1:5000/api/contact" : "/api/contact");
const initial = { fullName: "", contactInfo: "", category: "", projectType: "", budget: "", requirement: "" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^[+\d][\d\s().-]{5,28}\d$/;

function validate(values) {
  const errors = {};
  if (!values.fullName.trim()) errors.fullName = "Enter your full name.";
  const contact = values.contactInfo.trim();
  if (!contact) errors.contactInfo = "Enter an email address or phone number.";
  else if (!emailPattern.test(contact) && !phonePattern.test(contact)) errors.contactInfo = "Enter a valid email address or phone number.";
  if (!values.category) errors.category = "Choose a service category.";
  if (!values.projectType) errors.projectType = "Choose a project type.";
  if (!values.requirement.trim()) errors.requirement = "Describe what you need.";
  return errors;
}

export default function Contact() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);
  const projectTypes = [...new Set([...(SERVICES.find((service) => service.name === values.category)?.items || (values.category === "Something Else" ? ["Something else"] : [])), "Something else"])];

  useEffect(() => {
    const selectService = (event) => {
      const selection = typeof event.detail === "string" ? { category: event.detail } : event.detail || {};
      setValues((current) => ({ ...current, category: selection.category || current.category, projectType: selection.projectType || "" }));
      setErrors({});
      setStatus(null);
    };
    window.addEventListener("customer-solution-select", selectService);
    return () => window.removeEventListener("customer-solution-select", selectService);
  }, []);

  const change = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value, ...(name === "category" ? { projectType: "" } : {}) }));
    setErrors((current) => ({ ...current, [name]: undefined, ...(name === "category" ? { projectType: undefined } : {}) }));
    setStatus(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    const foundErrors = validate(values);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length) {
      setStatus({ type: "error", text: "Please complete the required fields." });
      document.getElementById(Object.keys(foundErrors)[0])?.focus();
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        full_name: values.fullName.trim(), contact_info: values.contactInfo.trim(), category: values.category,
        project_type: values.projectType, budget: values.budget.trim(), requirement: values.requirement.trim(),
      }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || "We could not submit your inquiry. Please try again.");
      setStatus({ type: "success", text: "Thanks. Your inquiry was submitted successfully." });
      setValues(initial);
    } catch (error) {
      setStatus({ type: "error", text: error.message || "We could not submit your inquiry. Please try again." });
    } finally { setSending(false); }
  };

  const field = (name, label, control, wide = false, required = true) => <div className={wide ? "field field--wide" : "field"}>
    <label htmlFor={name}>{label}{required ? " *" : ""}</label>{control}
    {errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>}
  </div>;

  return <section id="contact" className="section section--soft"><Reveal className="container contact-layout">
    <div><header className="section-heading"><p className="eyebrow">Contact</p><h2>Tell us what you need</h2><p>Share a few details in plain language. We’ll review your inquiry and discuss the next step.</p></header>
      <div className="contact-details"><a href="mailto:ajaysaini2301@gmail.com">ajaysaini2301@gmail.com</a><a href="https://wa.me/917014015155" target="_blank" rel="noreferrer">Message on WhatsApp</a></div>
    </div>
    <form className="card contact-form" onSubmit={submit} noValidate>
      {field("fullName", "Full Name", <input id="fullName" name="fullName" autoComplete="name" value={values.fullName} onChange={change} required aria-invalid={Boolean(errors.fullName)} />)}
      {field("contactInfo", "Email or Phone", <input id="contactInfo" name="contactInfo" autoComplete="email" value={values.contactInfo} onChange={change} required aria-invalid={Boolean(errors.contactInfo)} />)}
      {field("category", "Service Category", <select id="category" name="category" value={values.category} onChange={change} required><option value="">Choose a service</option>{SERVICES.map((service) => <option value={service.name} key={service.name}>{service.name}</option>)}<option value="Something Else">Something Else</option></select>)}
      {field("projectType", "Project Type", <select id="projectType" name="projectType" value={values.projectType} onChange={change} required disabled={!values.category}><option value="">Choose a project type</option>{projectTypes.map((item) => <option key={item}>{item}</option>)}</select>)}
      {field("budget", "Budget (optional)", <input id="budget" name="budget" value={values.budget} onChange={change} /> , false, false)}
      {field("requirement", "Requirement Description", <textarea id="requirement" name="requirement" placeholder="In simple words, what would you like help with?" value={values.requirement} onChange={change} required aria-invalid={Boolean(errors.requirement)} />, true)}
      {status && <p className={`form-status form-status--${status.type}`} role="status">{status.text}</p>}
      <div className="field field--wide"><button className="button" type="submit" disabled={sending}>{sending ? "Submitting…" : "Submit Inquiry"}</button></div>
    </form>
  </Reveal></section>;
}
