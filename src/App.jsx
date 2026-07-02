import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import Home from "./pages/Home";
import LoveCard from "./components/LoveCard";
import LetterPage from "./pages/LetterPage";

function App() {
  const [step, setStep] = useState("intro");

  return (
    <AnimatePresence mode="wait">
      {step === "intro" && (
        <motion.div
          key="intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.15,
            filter: "blur(20px)",
          }}
          transition={{
            duration: 0.8,
          }}
          className="h-screen"
        >
          <Home onStart={() => setStep("proposal")} />
        </motion.div>
      )}

      {step === "proposal" && (
        <motion.div
          key="proposal"
          initial={{
            opacity: 0,
            scale: 0.8,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            scale: 1.2,
            filter: "blur(20px)",
          }}
          transition={{
            duration: 0.8,
          }}
          className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,#ffd9eb,#ffe8f4,#f7d6ff)] flex items-center justify-center px-6"
        >
          <LoveCard
            onAccept={() => setStep("letter")}
          />
        </motion.div>
      )}

      {step === "letter" && (
        <motion.div
          key="letter"
          initial={{
            opacity: 0,
            scale: 0.7,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          transition={{
            duration: 0.8,
          }}
        >
          <LetterPage />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default App;