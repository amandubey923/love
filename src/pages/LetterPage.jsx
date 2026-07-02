import Envelope from "../components/Envelope";
import FloatingHearts from "../components/FloatingHearts";
import Sparkles from "../components/Sparkles";
import Confetti from "../components/Confetti";

const LetterPage = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-pink-300 via-rose-200 to-purple-200 flex items-center justify-center px-4">
      <Confetti />
      <FloatingHearts />
      <Sparkles />

      <div className="relative z-10">
        <Envelope />
      </div>
    </div>
  );
};

export default LetterPage;