import { motion } from "framer-motion";

const sparkles = Array.from({ length: 30 });

const Sparkles = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {sparkles.map((_, index) => {
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const size = 4 + Math.random() * 8;
        const delay = Math.random() * 5;
        const duration = 2 + Math.random() * 2;

        return (
          <motion.div
            key={index}
            initial={{
              opacity: 0,
              scale: 0,
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
              rotate: [0, 180, 360],
            }}
            transition={{
              repeat: Infinity,
              duration,
              delay,
              ease: "easeInOut",
            }}
            className="absolute rounded-full bg-white shadow-[0_0_20px_white]"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
            }}
          />
        );
      })}
    </div>
  );
};

export default Sparkles;