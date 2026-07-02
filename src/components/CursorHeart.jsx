import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect } from "react";

const CursorHeart = () => {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const x = useSpring(mouseX, {
    stiffness: 120,
    damping: 18,
  });

  const y = useSpring(mouseY, {
    stiffness: 120,
    damping: 18,
  });

  useEffect(() => {
    const move = (e) => {
      mouseX.set(e.clientX - 20);
      mouseY.set(e.clientY - 20);
    };

    window.addEventListener("mousemove", move);

    return () => {
      window.removeEventListener("mousemove", move);
    };
  }, []);

  return (
    <>
      {/* Glow */}

      <motion.div
        style={{
          x,
          y,
        }}
        className="pointer-events-none fixed z-50 h-20 w-20 rounded-full bg-pink-400/25 blur-2xl"
      />

      {/* Heart */}

      <motion.div
        style={{
          x,
          y,
        }}
        animate={{
          scale: [1, 1.2, 1],
          rotate: [-10, 10, -10],
        }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
        }}
        className="pointer-events-none fixed z-[60] flex h-10 w-10 items-center justify-center text-3xl"
      >
        💖
      </motion.div>

      {/* Small Spark */}

      <motion.div
        style={{
          x,
          y,
        }}
        animate={{
          opacity: [0.2, 1, 0.2],
          scale: [0.5, 1.5, 0.5],
        }}
        transition={{
          repeat: Infinity,
          duration: 1,
        }}
        className="pointer-events-none fixed z-40 h-3 w-3 rounded-full bg-white blur-sm"
      />
    </>
  );
};

export default CursorHeart;