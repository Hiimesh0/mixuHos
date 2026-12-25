import React from 'react';
import styles from './WorldMapBackground.module.css';

/**
 * Subtle, restrained world-map contour watermark for the Hero section.
 * Uses neutral slate/teal strokes without glowing dots or distracting animations.
 */
export const WorldMapBackground: React.FC = () => {
  return (
    <div className={styles.mapContainer} aria-hidden="true">
      <svg
        className={styles.mapSvg}
        viewBox="0 0 1440 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Subtle latitude curves */}
        <path d="M 0 160 Q 720 190 1440 160" stroke="#0f2942" strokeWidth="0.75" strokeOpacity="0.06" />
        <path d="M 0 300 Q 720 330 1440 300" stroke="#0f2942" strokeWidth="0.75" strokeOpacity="0.07" />
        <path d="M 0 440 Q 720 470 1440 440" stroke="#0f2942" strokeWidth="0.75" strokeOpacity="0.06" />

        {/* Stylized continental silhouettes */}
        <path
          d="M 180 120 C 220 95 310 105 350 150 C 385 190 365 245 330 270 C 300 290 255 280 235 325 C 205 300 185 255 160 235 C 140 195 150 150 180 120 Z"
          fill="#0f2942"
          fillOpacity="0.035"
          stroke="#0f766e"
          strokeWidth="1"
          strokeOpacity="0.14"
        />
        <path
          d="M 285 340 C 330 350 365 385 355 430 C 345 485 310 535 285 555 C 265 545 255 495 255 430 C 255 395 265 360 285 340 Z"
          fill="#0f2942"
          fillOpacity="0.035"
          stroke="#0f766e"
          strokeWidth="1"
          strokeOpacity="0.12"
        />
        <path
          d="M 640 115 C 690 105 740 125 755 160 C 735 195 700 215 660 205 C 630 185 620 140 640 115 Z"
          fill="#0f2942"
          fillOpacity="0.04"
          stroke="#0f766e"
          strokeWidth="1"
          strokeOpacity="0.14"
        />
        <path
          d="M 650 225 C 715 215 775 245 785 310 C 795 385 755 455 710 485 C 670 465 650 410 630 345 C 620 280 630 245 650 225 Z"
          fill="#0f2942"
          fillOpacity="0.035"
          stroke="#0f766e"
          strokeWidth="1"
          strokeOpacity="0.12"
        />
        <path
          d="M 780 105 C 860 80 980 95 1060 150 C 1120 195 1110 290 1060 325 C 1000 355 940 315 910 345 C 860 325 820 270 800 215 C 780 160 760 135 780 105 Z"
          fill="#0f2942"
          fillOpacity="0.04"
          stroke="#0f766e"
          strokeWidth="1"
          strokeOpacity="0.15"
        />
        <path
          d="M 1050 385 C 1110 375 1170 400 1180 445 C 1175 490 1125 510 1075 495 C 1035 475 1020 420 1050 385 Z"
          fill="#0f2942"
          fillOpacity="0.035"
          stroke="#0f766e"
          strokeWidth="1"
          strokeOpacity="0.12"
        />
      </svg>
    </div>
  );
};
