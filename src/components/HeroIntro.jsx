import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import { FaHeart } from "react-icons/fa";

const HeroIntro = ({ onStart }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 40 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1 }}
      className="relative w-full max-w-5xl overflow-hidden rounded-[40px] border border-white/40 bg-white/15 p-10 backdrop-blur-3xl shadow-[0_30px_80px_rgba(255,20,147,0.25)]"
    >
      {/* Glow */}
      <div className="absolute -left-24 -top-24 h-60 w-60 rounded-full bg-pink-400/30 blur-[100px]" />
      <div className="absolute -right-24 -bottom-24 h-60 w-60 rounded-full bg-fuchsia-400/30 blur-[100px]" />

      {/* Floating Hearts */}
      <motion.div
        animate={{
          y: [-10, 10, -10],
          rotate: [-8, 8, -8],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
        }}
        className="absolute top-8 left-10 text-pink-500 text-4xl"
      >
        ❤️
      </motion.div>

      <motion.div
        animate={{
          y: [10, -10, 10],
          rotate: [8, -8, 8],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
        }}
        className="absolute right-12 top-12 text-5xl"
      >
        💖
      </motion.div>

      <motion.div
        animate={{
          y: [-12, 12, -12],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
        }}
        className="absolute bottom-10 left-20 text-4xl"
      >
        💕
      </motion.div>

      <div className="relative z-10 text-center">
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-pink-600 via-fuchsia-500 to-rose-500 bg-clip-text text-6xl md:text-7xl font-black text-transparent"
        >
          Someone Has
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-3 bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-5xl md:text-6xl font-black text-transparent"
        >
          A Special Message
        </motion.h2>

        <div className="mt-10 h-20 flex items-center justify-center">
          <TypeAnimation
            sequence={[
              "Someone wants to tell you something... ❤️",
              2000,
              "Read it carefully... 💖",
              2000,
              "It comes straight from the heart... 💕",
              2000,
            ]}
            wrapper="span"
            speed={50}
            repeat={Infinity}
            className="text-2xl md:text-3xl font-semibold text-gray-700"
          />
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-4 text-xl text-gray-600"
        >
          Just one click can make someone's day beautiful...
        </motion.p>

        <motion.button
          whileHover={{
            scale: 1.08,
            boxShadow: "0px 0px 40px rgba(255,20,147,0.5)",
          }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className="group mt-14 inline-flex items-center gap-4 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 px-12 py-5 text-2xl font-bold text-white shadow-2xl transition-all duration-300"
        >
          <FaHeart className="group-hover:animate-pulse" />
          Open My Heart
          <FaHeart className="group-hover:animate-pulse" />
        </motion.button>

        <motion.p
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          className="mt-8 text-gray-500"
        >
          ✨ Click to begin the surprise ✨
        </motion.p>
      </div>
    </motion.div>
  );
};

export default HeroIntro;