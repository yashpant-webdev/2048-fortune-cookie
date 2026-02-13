import React, { useState } from "react";
import styles from "./cookieScreen.module.css";
import { FORTUNE_COOKIE_QUOTE_ARRAY } from "@/utils/constants";
import cookieImage from "@/assets/icons/cookie.png";
import paperTexture from "@/assets/icons/paperTexture.jpg";

interface CookieScreenProps {
  isWin: boolean;
  impossibleMode?: boolean;
  onPlayAgain: () => void;
}

const IMPOSSIBLE_MESSAGES = [
  "2048 on a 3\u00D73 grid? That's mathematically impossible! But hey, we admire your courage!",
  "Plot twist: You can't actually win this one. The board only has 9 cells, but you'd need at least 10 tiles in your chain!",
  "You just discovered the secret of Crazy mode \u2014 it's not hard, it's literally impossible. Respect for trying!",
  "Fun fact: To reach 2048, you need tiles from 2 to 1024 all on the board at once. That's 10 tiles on a 9-cell grid. The math doesn't math!",
];

const CookieScreen: React.FC<CookieScreenProps> = ({
  isWin,
  impossibleMode,
  onPlayAgain,
}) => {
  const [isBroken, setIsBroken] = useState(false);
  const [quote, setQuote] = useState("");

  const handleCookieClick = () => {
    if (!isBroken) {
      if (impossibleMode) {
        const idx = Math.floor(Math.random() * IMPOSSIBLE_MESSAGES.length);
        setQuote(IMPOSSIBLE_MESSAGES[idx]);
      } else {
        const randomIndex = Math.floor(
          Math.random() * FORTUNE_COOKIE_QUOTE_ARRAY.length,
        );
        setQuote(FORTUNE_COOKIE_QUOTE_ARRAY[randomIndex]);
      }
      setIsBroken(true);
    }
  };

  const getTitle = () => {
    if (impossibleMode) return "Surprise! \u{1F389}";
    return isWin ? "You reached 2048!" : "Game Over!";
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.container}>
        <h1 className={styles.title}>{getTitle()}</h1>

        {!isBroken ? (
          <div className={styles.cookieContainer}>
            <h2 className={styles.instruction}>
              {impossibleMode ? "A special cookie for you!" : "Fortune Cookie"}
            </h2>
            <h2 className={styles.instruction}>Tap to break!</h2>
            <div className={styles.cookie} onClick={handleCookieClick}>
              <img
                src={cookieImage}
                alt="Fortune Cookie"
                className={styles.cookieImage}
                height={200}
                width={200}
              />
            </div>
          </div>
        ) : (
          <div className={styles.fortuneContainer}>
            <h3
              className={styles.cookieQuote}
              style={{ backgroundImage: `url(${paperTexture})` }}
            >
              {quote}
            </h3>
            <button className={styles.playAgainButton} onClick={onPlayAgain}>
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CookieScreen;
