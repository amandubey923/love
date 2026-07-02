import { motion } from "framer-motion";
import { FaHeart } from "react-icons/fa";
import { useRef } from "react";

import ProfileCard from "./ProfileCard";
import MovingButton from "./MovingButton";

const LoveCard = ({ onAccept }) => {
  const cardRef = useRef(null);

  const handleMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateY = ((x - rect.width / 2) / rect.width) * 8;
    const rotateX = -((y - rect.height / 2) / rect.height) * 8;

    card.style.transform = `
      perspective(1800px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale(1.01)
    `;
  };

  const handleLeave = () => {
    if (!cardRef.current) return;

    cardRef.current.style.transform = `
      perspective(1800px)
      rotateX(0deg)
      rotateY(0deg)
      scale(1)
    `;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="flex justify-center items-center w-full px-5"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className="
        relative
        w-[94vw]
        max-w-[1600px]
        min-h-[650px]
        overflow-hidden
        rounded-[45px]
        border
        border-white/40
        bg-white/15
        backdrop-blur-3xl
        shadow-[0_35px_100px_rgba(255,20,147,.20)]
        transition-transform
        duration-200
        "
      >
        {/* Border */}

        <div className="absolute inset-0 rounded-[45px] p-[2px]">
          <div className="h-full w-full rounded-[43px] bg-gradient-to-r from-pink-400 via-fuchsia-400 to-rose-400 opacity-20 blur-sm" />
        </div>

        {/* Glow */}

        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            repeat: Infinity,
            duration: 5,
          }}
          className="absolute left-1/2 -top-20 h-64 w-64 -translate-x-1/2 rounded-full bg-pink-500/30 blur-[120px]"
        />

        {/* Floating Hearts */}

        <motion.div
          animate={{ y: [-8, 8, -8] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="absolute left-10 top-8 text-4xl"
        >
          💖
        </motion.div>

        <motion.div
          animate={{ y: [8, -8, 8] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="absolute right-10 top-8 text-4xl"
        >
          💕
        </motion.div>

        <div className="relative z-10 px-14 py-7">

          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="
            text-center
            text-5xl
            lg:text-6xl
            xl:text-7xl
            font-black
            bg-gradient-to-r
            from-pink-600
            via-rose-500
            to-fuchsia-600
            bg-clip-text
            text-transparent
            "
          >
            My Love Proposal
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-2 text-center text-xl lg:text-2xl text-gray-700"
          >
            I have something special to ask you...
          </motion.p>

          <div className="mt-6">
            <ProfileCard />
          </div>

          <motion.h2
            animate={{
              scale: [1, 1.02, 1],
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
            }}
            className="
            mt-6
            text-center
            text-4xl
            lg:text-5xl
            xl:text-6xl
            font-black
            text-pink-600
            "
          >
            Do You Love Me?
          </motion.h2>

          <p className="mt-2 text-center text-xl lg:text-2xl text-gray-600">
            I promise to always make you smile ❤️
          </p>

          <div className="relative mt-6 flex justify-center items-center gap-24 h-28">

            <motion.button
              whileHover={{
                scale: 1.08,
                boxShadow: "0 0 40px rgba(255,20,147,.45)",
              }}
              whileTap={{
                scale: 0.95,
              }}
              onClick={onAccept}
              className="
              group
              flex
              items-center
              gap-3
              rounded-full
              bg-gradient-to-r
              from-pink-500
              via-rose-500
              to-fuchsia-500
              px-10
              py-4
              text-xl
              font-bold
              text-white
              shadow-2xl
              "
            >
              <FaHeart className="group-hover:animate-bounce" />
              YES
            </motion.button>

            <MovingButton />

          </div>

        </div>
      </div>
    </motion.div>
  );
};

export default LoveCard;