import { useState } from "react";
import { motion } from "framer-motion";

const messages = [
  "Nice Try 😂",
  "No Escape 😝",
  "Think Again ❤️",
  "You Can't Catch Me 😜",
  "Please Say Yes 🥹",
  "I'm Too Fast 💨",
  "Mission Failed 😆",
  "Still Trying? 😂",
  "Hehe 😝",
  "Not Today ❤️",
];

const MovingButton = () => {
  const [position, setPosition] = useState({
    x: 220,
    y: 0,
  });

  const [rotation, setRotation] = useState(0);
  const [message, setMessage] = useState("");
  const [speed, setSpeed] = useState(0.5);

  const move = () => {
    const x = Math.random() * 520 - 260;
    const y = Math.random() * 220 - 110;

    setPosition({ x, y });

    setRotation(Math.random() * 60 - 30);

    setMessage(messages[Math.floor(Math.random() * messages.length)]);

    setSpeed((prev) => Math.min(prev + 0.05, 1));
  };

  return (
    <>
      <motion.button
        animate={{
          x: position.x,
          y: position.y,
          rotate: rotation,
          scale: [1, 1.08, 1],
        }}
        transition={{
          type: "spring",
          stiffness: 250 + speed * 250,
          damping: 12,
        }}
        onMouseEnter={move}
        onMouseMove={move}
        onTouchStart={move}
        onClick={move}
        className="
        absolute
        px-12
        py-5
        rounded-full
        bg-gradient-to-r
        from-gray-400
        to-gray-500
        text-white
        text-2xl
        font-bold
        shadow-2xl
        select-none
        cursor-pointer
        "
      >
        NO
      </motion.button>

      {message && (
        <motion.div
          key={message}
          initial={{
            opacity: 0,
            scale: 0.8,
            y: 20,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
          }}
          className="
          absolute
          left-1/2
          bottom-2
          -translate-x-1/2
          rounded-full
          bg-white/70
          backdrop-blur-xl
          px-6
          py-2
          text-lg
          font-bold
          text-pink-600
          shadow-xl
          "
        >
          {message}
        </motion.div>
      )}
    </>
  );
};

export default MovingButton;