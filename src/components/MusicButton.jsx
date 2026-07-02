import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaMusic, FaPause } from "react-icons/fa";
import music from "../assets/music.mp3";

const MusicButton = () => {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    audioRef.current = new Audio(music);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.4;

    return () => {
      audioRef.current.pause();
    };
  }, []);

  const toggleMusic = async () => {
    if (!audioRef.current) return;

    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setPlaying(true);
      } catch (err) {
        console.log(err);
      }
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.1, rotate: 8 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleMusic}
      className="fixed top-6 right-6 z-[999] w-14 h-14 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-2xl flex items-center justify-center"
    >
      {playing ? <FaPause size={18} /> : <FaMusic size={18} />}
    </motion.button>
  );
};

export default MusicButton;