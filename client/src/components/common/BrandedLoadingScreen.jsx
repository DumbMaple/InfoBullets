import React, { useState, useEffect } from 'react';

const EDITORIAL_MESSAGES = [
  "Understanding the world, one story at a time.",
  "Connecting the dots behind today's headlines.",
  "Your world. Your perspective. Your briefing.",
  "Making sense of what matters.",
  "Verified journalistic wire reporting, synthesized for clarity."
];

export const BrandedLoadingScreen = ({ isVisible, minDisplayMs = 600, onFadeComplete }) => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [shouldRender, setShouldRender] = useState(isVisible);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Rotate editorial quotes
  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % EDITORIAL_MESSAGES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [isVisible]);

  // Handle graceful fade-out
  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      setIsFadingOut(false);
    } else if (shouldRender && !isFadingOut) {
      setIsFadingOut(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsFadingOut(false);
        if (onFadeComplete) onFadeComplete();
      }, 450); // Matches CSS transition duration
      return () => clearTimeout(timer);
    }
  }, [isVisible, shouldRender, isFadingOut, onFadeComplete]);

  if (!shouldRender) return null;

  return (
    <div 
      className={`branded-loading-backdrop ${isFadingOut ? 'fade-out' : 'fade-in'}`}
      role="status"
      aria-live="polite"
      aria-label="Loading InfoBullets"
    >
      <div className="branded-loading-card">
        {/* Crest & Monogram */}
        <div className="branded-loading-crest">
          <div className="crest-seal">
            <span className="crest-letter">IB</span>
          </div>
        </div>

        {/* Wordmark */}
        <h1 className="branded-loading-wordmark">InfoBullets</h1>
        <span className="branded-loading-subtitle">JOURNALISTIC INTELLIGENCE</span>

        {/* Animated Gold Hairline Beam */}
        <div className="branded-loading-beam-track" aria-hidden="true">
          <div className="branded-loading-beam-thumb" />
        </div>

        {/* Rotating Editorial Messages */}
        <div className="branded-loading-message-wrapper">
          <p key={currentMessageIndex} className="branded-loading-message">
            &ldquo;{EDITORIAL_MESSAGES[currentMessageIndex]}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
};

export default BrandedLoadingScreen;

