import React, { useState, useRef, useEffect } from "react";
import styles from "./settingsMenu.module.css";
import { Difficulty } from "@utils/types";
import { DIFFICULTY_CONFIG } from "@utils/gameDefaults";
import settingsIcon from "@/assets/icons/settings.png";

interface SettingsMenuProps {
  currentDifficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
}

const difficulties: Difficulty[] = ["easy", "medium", "hard", "crazy"];

const SettingsMenu: React.FC<SettingsMenuProps> = ({
  currentDifficulty,
  onDifficultyChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={styles.settingsContainer} ref={containerRef}>
      <button
        className={styles.gearButton}
        onClick={() => setIsOpen(!isOpen)}
        title="Settings"
      >
        <img src={settingsIcon} alt="Settings" className={styles.gearIcon} />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          {difficulties.map((diff) => {
            const config = DIFFICULTY_CONFIG[diff];
            return (
              <button
                key={diff}
                className={`${styles.dropdownItem} ${diff === currentDifficulty ? styles.active : ""}`}
                onClick={() => {
                  onDifficultyChange(diff);
                  setIsOpen(false);
                }}
              >
                <span className={styles.emoji}>{config.emoji}</span>
                <span className={styles.label}>{config.label}</span>
                <span className={styles.gridInfo}>
                  {config.gridSize}x{config.gridSize}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SettingsMenu;
