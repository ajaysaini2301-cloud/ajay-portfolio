import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./sections/Home/Home";
import About from "./sections/About/About";
import Skills from "./sections/Skills/Skills";
import Services from "./sections/Services/Services";
import Projects from "./sections/Projects/Projects";
import Contact from "./sections/Contact/Contact";
import Process from "./sections/Process/Process";
import Solutions from "./sections/Solutions/Solutions";
import CursorTrail from "./components/layout/CursorTrail";

function App() {
  const discussCategory = (category) => {
    window.dispatchEvent(new CustomEvent("customer-solution-select", { detail: category }));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <CursorTrail />
      <Navbar />
      <main>
        <Home />
        <Solutions onDiscuss={discussCategory} />
        <About />
        <Skills />
        <Services />
        <Projects />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;
