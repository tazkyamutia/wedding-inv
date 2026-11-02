import React, { useState } from 'react';

/**
 * Custom original fine-line botanical & floral SVG ornament divider.
 */
export const FloralDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 280 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`w-48 h-6 text-gold-soft/80 ${className}`}
  >
    <path
      d="M10 16H112M168 16H270"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeOpacity="0.5"
    />
    <path
      d="M140 6C143 11 143 21 140 26C137 21 137 11 140 6Z"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M140 16C132 10 124 11 120 16C124 21 132 22 140 16Z"
      stroke="currentColor"
      strokeWidth="1.1"
    />
    <path
      d="M140 16C148 10 156 11 160 16C156 21 148 22 140 16Z"
      stroke="currentColor"
      strokeWidth="1.1"
    />
    <circle cx="114" cy="16" r="2" fill="currentColor" />
    <circle cx="166" cy="16" r="2" fill="currentColor" />
  </svg>
);

/**
 * Custom original architectural wedding stationery arch illustration (no real people).
 */
export const BotanicalArchIllustration: React.FC<{
  primaryColor?: string;
  secondaryColor?: string;
  className?: string;
}> = ({
  primaryColor = '#B8665A',
  secondaryColor = '#7C8F7A',
  className = 'w-full h-full',
}) => (
  <svg
    viewBox="0 0 400 500"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <rect width="400" height="500" fill="#FBF7F2" />
    <path
      d="M70 460V210C70 138.203 128.203 80 200 80C271.797 80 330 138.203 330 210V460H70Z"
      fill="#F3ECE3"
      stroke={primaryColor}
      strokeWidth="1.2"
      strokeOpacity="0.45"
    />
    <path
      d="M92 460V214C92 154.353 140.353 106 200 106C259.647 106 308 154.353 308 214V460"
      stroke="#C9A66B"
      strokeWidth="1"
      strokeDasharray="3 3"
      strokeOpacity="0.7"
    />
    {/* Sun / Moon disc */}
    <circle cx="200" cy="185" r="42" fill={primaryColor} fillOpacity="0.14" />
    {/* Delicate botanical branches */}
    <path
      d="M115 390C135 330 165 280 215 240"
      stroke={secondaryColor}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M145 335C130 322 125 305 138 296C150 305 152 322 145 335Z"
      fill={secondaryColor}
      fillOpacity="0.25"
      stroke={secondaryColor}
      strokeWidth="1.2"
    />
    <path
      d="M175 295C192 288 204 295 202 308C190 312 180 305 175 295Z"
      fill={secondaryColor}
      fillOpacity="0.25"
      stroke={secondaryColor}
      strokeWidth="1.2"
    />
    <path
      d="M168 282C155 268 154 252 166 245C176 254 176 270 168 282Z"
      fill={primaryColor}
      fillOpacity="0.2"
      stroke={primaryColor}
      strokeWidth="1.2"
    />
    {/* Minimalist couple rings emblem */}
    <circle
      cx="188"
      cy="370"
      r="22"
      stroke="#C9A66B"
      strokeWidth="1.6"
    />
    <circle
      cx="212"
      cy="370"
      r="22"
      stroke={primaryColor}
      strokeWidth="1.6"
    />
  </svg>
);

/**
 * Resilient image component with automatic SVG/gradient botanical fallback
 * so no broken image frame ever renders.
 */
export interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackColors?: string[];
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt = '',
  fallbackColors = ['#FBF7F2', '#B8665A', '#7C8F7A'],
  fallbackLabel,
  className = '',
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center bg-ivory-dark ${className}`}
        role="img"
        aria-label={alt || fallbackLabel || 'Ilustrasi undangan'}
      >
        <BotanicalArchIllustration
          primaryColor={fallbackColors[1] || '#B8665A'}
          secondaryColor={fallbackColors[2] || '#7C8F7A'}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};
