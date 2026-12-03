import React from 'react';
import robotZLight from '../assets/zen_tech_robot_z.png';
import robotZDark from '../assets/zen_tech_robot_z_white.png';
import wordmarkLight from '../assets/zen_tech_wordmark.png';
import wordmarkDark from '../assets/zen_tech_wordmark_white.png';
import wordmarkCosmic from '../assets/zen_tech_wordmark_cosmic.png';

interface LogoProps {
  isDarkBg?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showIcon?: boolean;
  useCosmicGradient?: boolean;
}

/**
 * Official ZEN AUTONOMOUS SYSTEMS Logo:
 * - Robotic "Z" arm logo mark on the left (controlled by showIcon, default true)
 * - Vertical separator line (controlled by showIcon, default true)
 * - Official wordmark image (ZEN AUTONOMOUS — SYSTEMS —) calibrated cleanly to fit available container width
 * - Adapts to light (header) and dark (footer) themes automatically
 */
export const ZenTechLogo: React.FC<LogoProps> = ({
  isDarkBg = false,
  className = '',
  size = 'md',
  showIcon = true,
  useCosmicGradient = false,
}) => {
  const robotZIconSrc = isDarkBg ? robotZDark : robotZLight;
  const wordmarkSrc = useCosmicGradient
    ? wordmarkCosmic
    : isDarkBg
    ? wordmarkDark
    : wordmarkLight;
  const lineColor = isDarkBg ? 'rgba(255, 255, 255, 0.45)' : '#080808';

  const iconSizeClasses =
    size === 'sm'
      ? 'w-7 h-7 sm:w-8 sm:h-8'
      : size === 'xl'
      ? 'w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36'
      : size === 'lg'
      ? 'w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28'
      : 'w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11';

  const verticalBarHeight =
    size === 'sm'
      ? 'clamp(16px, 3vw, 20px)'
      : size === 'xl'
      ? 'clamp(52px, 10vw, 84px)'
      : size === 'lg'
      ? 'clamp(36px, 7.5vw, 66px)'
      : 'clamp(20px, 3.6vw, 28px)';

  const wordmarkSizeStyle =
    size === 'sm'
      ? { height: 'clamp(16px, 2.5vw, 20px)' }
      : size === 'xl'
      ? { height: 'clamp(52px, 10vw, 84px)' }
      : size === 'lg'
      ? { height: 'clamp(34px, 7.5vw, 66px)' }
      : { height: 'clamp(17px, 3.6vw, 26px)' };

  return (
    <div
      className={`inline-flex items-center gap-2 sm:gap-2.5 max-w-full min-w-0 select-none ${className}`}
      aria-label="Zen Autonomous Systems Logo"
    >
      {/* 1. Robotic 'Z' Logo Mark */}
      {showIcon && (
        <img
          src={robotZIconSrc}
          alt="Zen Autonomous Systems Robotic Z Logo"
          className={`${iconSizeClasses} object-contain shrink-0`}
        />
      )}

      {/* 2. Vertical separator line */}
      {showIcon && (
        <span
          className="w-[1.5px] sm:w-[2px] rounded-full shrink-0 transition-colors duration-300"
          style={{
            height: verticalBarHeight,
            backgroundColor: lineColor,
          }}
          aria-hidden="true"
        />
      )}

      {/* 3. Official Wordmark Name */}
      <img
        src={wordmarkSrc}
        alt="Zen Autonomous Systems"
        style={wordmarkSizeStyle}
        className={`w-auto max-w-full min-w-0 object-contain shrink transition-all duration-300 ${
          showIcon ? 'object-left' : 'object-center'
        }`}
      />
    </div>
  );
};

export default ZenTechLogo;
