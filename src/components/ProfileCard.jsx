import { motion } from "framer-motion";
import { FaHeart } from "react-icons/fa";

import myPhoto from "../assets/my.jpg";
import herPhoto from "../assets/her.jpg";

const imageAnimation = {
  hover: {
    scale: 1.06,
    y: -12,
    transition: {
      duration: 0.35,
    },
  },
};

const ProfileCard = () => {
  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-36">

      {/* MY PHOTO */}

      <motion.div
        variants={imageAnimation}
        whileHover="hover"
        className="flex flex-col items-center"
      >
        <div className="relative">

          {/* Glow */}

          <div className="absolute inset-0 rounded-full bg-pink-500 blur-[80px] opacity-40 scale-110" />

          {/* Rotating Border */}

          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              repeat: Infinity,
              duration: 8,
              ease: "linear",
            }}
            className="absolute -inset-3 rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-rose-500"
          />

          <div className="relative rounded-full bg-white p-[8px] shadow-2xl">
            <img
              src={myPhoto}
              alt="Me"
              className="
              h-72
              w-72
              xl:h-80
              xl:w-80
              rounded-full
              object-cover
              "
            />
          </div>
        </div>

        <h3 className="mt-8 text-5xl font-black text-pink-700">
          Me ❤️
        </h3>
      </motion.div>

      {/* CENTER */}

      <motion.div
        animate={{
          scale: [1, 1.18, 1],
          rotate: [-10, 10, -10],
        }}
        transition={{
          repeat: Infinity,
          duration: 2,
        }}
        className="relative flex flex-col items-center"
      >
        <div className="absolute h-40 w-40 rounded-full bg-pink-400/40 blur-[80px]" />

        <FaHeart
          size={130}
          className="relative text-pink-500 drop-shadow-2xl"
        />

        <motion.p
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
          }}
          className="mt-6 text-3xl font-bold text-pink-600"
        >
          Perfect Match
        </motion.p>
      </motion.div>

      {/* HER PHOTO */}

      <motion.div
        variants={imageAnimation}
        whileHover="hover"
        className="flex flex-col items-center"
      >
        <div className="relative">

          {/* Glow */}

          <div className="absolute inset-0 rounded-full bg-fuchsia-500 blur-[80px] opacity-40 scale-110" />

          {/* Rotating Border */}

          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              repeat: Infinity,
              duration: 8,
              ease: "linear",
            }}
            className="absolute -inset-3 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500"
          />

          <div className="relative rounded-full bg-white p-[8px] shadow-2xl">
            <img
              src={herPhoto}
              alt="Her"
              className="
              h-72
              w-72
              xl:h-80
              xl:w-80
              rounded-full
              object-cover
              "
            />
          </div>
        </div>

        <h3 className="mt-8 text-5xl font-black text-pink-700">
          You ❤️
        </h3>
      </motion.div>

    </div>
  );
};

export default ProfileCard;