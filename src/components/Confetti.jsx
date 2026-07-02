import Confetti from "react-confetti";
import { useEffect, useState } from "react";

const CelebrationConfetti = () => {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const resize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", resize);

    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <Confetti
      width={size.width}
      height={size.height}
      recycle={true}
      numberOfPieces={220}
      gravity={0.18}
    />
  );
};

export default CelebrationConfetti;