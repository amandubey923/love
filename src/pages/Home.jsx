import { motion } from "framer-motion";

import HeroIntro from "../components/HeroIntro";
import FloatingBackground from "../components/FloatingBackground";
import CursorHeart from "../components/CursorHeart";
import MusicButton from "../components/MusicButton";

const Home = ({ onStart }) => {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_top_left,#ffd9eb,#ffe8f4,#f7d6ff)]">
      {/* Animated Background */}
      <FloatingBackground />

      {/* Mouse Glow */}
      <CursorHeart />

      {/* Soft Gradient Blobs */}
      <motion.div
        animate={{
          x: [0, 80, -40, 0],
          y: [0, -60, 40, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-pink-400/30 blur-[120px]"
      />

      <motion.div
        animate={{
          x: [0, -60, 50, 0],
          y: [0, 70, -50, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-fuchsia-300/30 blur-[140px]"
      />

      <motion.div
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
        }}
        className="absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 blur-[150px]"
      />

      <MusicButton />

      <div className="relative z-20 flex h-full items-center justify-center px-6">
        <HeroIntro onStart={onStart} />
      </div>
    </div>
  );
};

export default Home;