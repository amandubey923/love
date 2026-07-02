import { motion } from "framer-motion";
import { FaHeart } from "react-icons/fa";

const hearts = Array.from({ length: 20 });

const FloatingHearts = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {hearts.map((_, index) => {
        const left = Math.random() * 100;
        const duration = 8 + Math.random() * 8;
        const delay = Math.random() * 5;
        const size = 12 + Math.random() * 22;

        return (
          <motion.div
            key={index}
            initial={{
              y: "110vh",
              opacity: 0,
            }}
            animate={{
              y: "-20vh",
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              repeat: Infinity,
              duration,
              delay,
              ease: "linear",
            }}
            className="absolute text-pink-400"
            style={{
              left: `${left}%`,
              fontSize: size,
            }}
          >
            <FaHeart />
          </motion.div>
        );
      })}
    </div>
  );
};

export default FloatingHearts;