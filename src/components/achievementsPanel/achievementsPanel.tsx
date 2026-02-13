import React from "react";
import styles from "./achievementsPanel.module.css";
import { Achievement } from "@utils/types";
import closeIcon from "@/assets/icons/close.png";

interface AchievementsPanelProps {
  achievements: Achievement[];
  onClose: () => void;
}

const AchievementsPanel: React.FC<AchievementsPanelProps> = ({
  achievements,
  onClose,
}) => {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Achievements</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <img src={closeIcon} alt="Close" className={styles.closeIcon} />
          </button>
        </div>

        <div className={styles.badgeGrid}>
          {achievements.map((achievement) => {
            const isUnlocked = achievement.unlockedAt !== null;
            return (
              <div
                key={achievement.id}
                className={`${styles.badge} ${!isUnlocked ? styles.badgeLocked : ""}`}
              >
                <span className={styles.badgeIcon}>
                  {isUnlocked ? achievement.icon : "\u{1F512}"}
                </span>
                <p className={styles.badgeName}>{achievement.name}</p>
                <p className={styles.badgeDesc}>{achievement.description}</p>
                {isUnlocked && achievement.unlockedAt && (
                  <p className={styles.badgeDate}>
                    {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AchievementsPanel;
