import { motion } from "framer-motion";

const hearts = Array.from({ length: 25 });
const sparkles = Array.from({ length: 35 });

const FloatingBackground = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Floating Hearts */}

      {hearts.map((_, index) => {
        const left = Math.random() * 100;
        const size = 18 + Math.random() * 30;
        const duration = 12 + Math.random() * 10;
        const delay = Math.random() * 8;

        return (
          <motion.div
            key={`heart-${index}`}
            initial={{
              y: "110vh",
              opacity: 0,
            }}
            animate={{
              y: "-20vh",
              opacity: [0, 1, 1, 0],
              rotate: [0, 180, 360],
            }}
            transition={{
              repeat: Infinity,
              duration,
              delay,
              ease: "linear",
            }}
            style={{
              left: `${left}%`,
              fontSize: size,
            }}
            className="absolute"
          >
            💖
          </motion.div>
        );
      })}

      {/* Sparkles */}

      {sparkles.map((_, index) => {
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const size = 2 + Math.random() * 5;

        return (
          <motion.div
            key={`sparkle-${index}`}
            initial={{
              scale: 0,
              opacity: 0,
            }}
            animate={{
              scale: [0, 1.8, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: 2 + Math.random() * 2,
              delay: Math.random() * 5,
            }}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
            }}
            className="absolute rounded-full bg-white shadow-[0_0_18px_white]"
          />
        );
      })}

      {/* Animated Blobs */}

      <motion.div
        animate={{
          x: [0, 120, 0],
          y: [0, -80, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-pink-400/30 blur-[120px]"
      />

      <motion.div
        animate={{
          x: [0, -120, 0],
          y: [0, 90, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-fuchsia-400/30 blur-[140px]"
      />
    </div>
  );
};

export default FloatingBackground;