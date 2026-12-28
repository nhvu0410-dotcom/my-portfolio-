import { useState } from "react";
import { LanguageProvider } from "./i18n/LanguageContext";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Expertise } from "./components/Expertise";
import { Projects } from "./components/Projects";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

export function App() {
  const [suggestedBrief, setSuggestedBrief] = useState("");

  return (
    <LanguageProvider>
      <Header />
      <main>
        <Hero />
        <Expertise />
        <Projects onSelectTopic={setSuggestedBrief} />
        <Contact suggestedBrief={suggestedBrief} />
      </main>
      <Footer />
    </LanguageProvider>
  );
}

export default App;
