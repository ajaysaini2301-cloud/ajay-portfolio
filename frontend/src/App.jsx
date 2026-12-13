import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./sections/Home/Home";
import About from "./sections/About/About";
import Services from "./sections/Services/Services";
import Contact from "./sections/Contact/Contact";
import Process from "./sections/Process/Process";
import Solutions from "./sections/Solutions/Solutions";
import Chatbot from "./components/Chatbot";
import "./App.css";

function App() {
  const discussCategory = (category, projectType = "") => {
    window.dispatchEvent(new CustomEvent("customer-solution-select", { detail: { category, projectType } }));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };
  return <><Navbar /><main><Home /><Services onDiscuss={discussCategory} /><Solutions onDiscuss={discussCategory} /><Process /><About /><Contact /></main><Footer /><Chatbot onDiscuss={discussCategory} /></>;
}

export default App;
