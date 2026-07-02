import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import { FaHeart } from "react-icons/fa";

const LoveLetter = () => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 120,
        scale: 0.8,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: 1,
      }}
      className="relative w-[420px] md:w-[560px] overflow-hidden rounded-[32px] border border-yellow-100 bg-gradient-to-br from-[#fffdf6] via-[#fff7eb] to-[#fff1dc] p-10 shadow-[0_25px_80px_rgba(0,0,0,0.25)]"
    >
      {/* Paper Glow */}

      <div className="absolute -top-20 -left-20 h-60 w-60 rounded-full bg-pink-300/30 blur-[90px]" />

      <div className="absolute -bottom-24 -right-24 h-60 w-60 rounded-full bg-amber-300/20 blur-[90px]" />

      {/* Decorative Hearts */}

      <motion.div
        animate={{
          rotate: [0, 15, -15, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 4,
        }}
        className="absolute right-8 top-8 text-pink-500 text-3xl"
      >
        ❤️
      </motion.div>

      <motion.div
        animate={{
          y: [-8, 8, -8],
        }}
        transition={{
          repeat: Infinity,
          duration: 3,
        }}
        className="absolute left-8 bottom-8 text-2xl text-rose-400"
      >
        💖
      </motion.div>

      {/* Title */}

      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-4xl font-black text-pink-700"
      >
        For The Most Beautiful Girl
      </motion.h1>

      <p className="mt-2 text-center text-3xl">❤️</p>

      {/* Letter */}

      <div className="mt-10 leading-10 text-[21px] text-gray-700 font-medium">
        <TypeAnimation
          sequence={[
            `Dear,

From the very first day,
your smile became my favorite place.

Every conversation with you
makes my heart a little happier.

Thank you for making my life
more beautiful than yesterday.

No matter what happens,
I promise to always respect you,
support you,
care for you,
and make you smile.

I don't know what the future holds...

But if you'll allow me...

I'd love to walk through it with you.

I Love You ❤️`,
          ]}
          speed={75}
          cursor={true}
          wrapper="div"
        />
      </div>

      {/* Divider */}

      <div className="my-8 h-px w-full bg-gradient-to-r from-transparent via-pink-300 to-transparent" />

      {/* Signature */}

      <motion.div
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        transition={{
          delay: 8,
        }}
        className="text-right"
      >
        <p className="text-lg text-gray-500">
          Forever Yours,
        </p>

        <h2 className="mt-2 text-4xl font-black bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
          Amsi ❤️
        </h2>

        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            repeat: Infinity,
            duration: 1.5,
          }}
          className="mt-4 flex justify-end"
        >
          <FaHeart
            size={28}
            className="text-pink-500"
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default LoveLetter;