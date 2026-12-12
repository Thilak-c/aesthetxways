'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

const DEFAULT_CHARS = '!<>-_\\/[]{}—=+*^?#________';

/**
 * Character-by-character glitch/scramble animation.
 * When `neverReveal` is true, it loops endlessly without ever revealing the underlying price.
 */
export default function GlitchPrice({
  text,
  prefix = '',
  chars = DEFAULT_CHARS,
  charTime = 10,
  loop = false,
  loopDelay = 2200,
  neverReveal = false,
  className = '',
  style,
}) {
  const finalStr = String(text ?? '');
  const charCount = Math.max(4, finalStr.length || 5);
  const initialMask = neverReveal ? '_'.repeat(charCount) : finalStr;
  const [displayText, setDisplayText] = useState(initialMask);
  const elRef = useRef(null);
  const intervalsRef = useRef([]);
  const loopTimeoutRef = useRef(null);
  const isInViewRef = useRef(false);
  const hasPlayedRef = useRef(false);
  const isMountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    intervalsRef.current.forEach((id) => clearInterval(id));
    intervalsRef.current = [];
    if (loopTimeoutRef.current) {
      clearTimeout(loopTimeoutRef.current);
      loopTimeoutRef.current = null;
    }
  }, []);

  const runGlitch = useCallback(() => {
    clearTimers();
    if (!isMountedRef.current) return;

    const randomChar = () => chars[Math.floor(Math.random() * chars.length)] || '_';

    if (neverReveal) {
      const buffer = Array.from({ length: charCount }, () => randomChar());
      setDisplayText(buffer.join(''));

      for (let i = 0; i < charCount; i++) {
        const timeDiff = Math.floor(Math.random() * 45) + 25;
        const intervalId = setInterval(() => {
          if (!isMountedRef.current || !isInViewRef.current) return;
          buffer[i] = randomChar();
          setDisplayText(buffer.join(''));
        }, timeDiff);
        intervalsRef.current.push(intervalId);
      }
      return;
    }

    if (!finalStr) {
      setDisplayText('');
      return;
    }

    const buffer = Array.from({ length: finalStr.length }, (_, idx) =>
      finalStr.charAt(idx) === ' ' ? ' ' : randomChar()
    );
    setDisplayText(buffer.join(''));

    let resolvedCount = 0;
    const total = finalStr.length;

    for (let i = 0; i < total; i++) {
      if (finalStr.charAt(i) === ' ') {
        resolvedCount += 1;
        continue;
      }
      const timeDiff = Math.floor(Math.random() * 40) + 10;
      let remaining = Math.floor(Math.random() * 2) + charTime;

      const intervalId = setInterval(() => {
        if (!isMountedRef.current) {
          clearInterval(intervalId);
          return;
        }
        if (remaining <= 0) {
          clearInterval(intervalId);
          buffer[i] = finalStr.charAt(i);
          resolvedCount += 1;
          setDisplayText(buffer.join(''));

          if (resolvedCount === total && loop && loopDelay > 0 && isInViewRef.current && isMountedRef.current) {
            loopTimeoutRef.current = setTimeout(() => {
              if (isInViewRef.current && isMountedRef.current) {
                runGlitch();
              }
            }, loopDelay);
          }
        } else {
          buffer[i] = randomChar();
          remaining -= 1;
          setDisplayText(buffer.join(''));
        }
      }, timeDiff);

      intervalsRef.current.push(intervalId);
    }
  }, [finalStr, charCount, chars, charTime, loop, loopDelay, neverReveal, clearTimers]);

  useEffect(() => {
    hasPlayedRef.current = false;
    setDisplayText(neverReveal ? '_'.repeat(charCount) : finalStr);
  }, [finalStr, neverReveal, charCount]);

  useEffect(() => {
    isMountedRef.current = true;
    const node = elRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!isInViewRef.current && (loop || neverReveal || !hasPlayedRef.current)) {
              isInViewRef.current = true;
              hasPlayedRef.current = true;
              runGlitch();
            } else {
              isInViewRef.current = true;
            }
          } else {
            isInViewRef.current = false;
            clearTimers();
            setDisplayText(neverReveal ? '_'.repeat(charCount) : finalStr);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => {
      isMountedRef.current = false;
      observer.disconnect();
      clearTimers();
    };
  }, [runGlitch, clearTimers, finalStr, loop, neverReveal, charCount]);

  return (
    <span
      ref={elRef}
      onMouseEnter={!neverReveal && loop ? runGlitch : undefined}
      aria-label={neverReveal ? 'Price hidden for sold out item' : undefined}
      className={neverReveal ? `inline-flex items-baseline ${className}` : `inline-block tabular-nums ${className}`}
      style={style}
    >
      {neverReveal ? (
        <>
          {prefix ? <span className="shrink-0 whitespace-pre">{prefix}</span> : null}
          <span className="inline-flex shrink-0">
            {displayText.split('').map((ch, idx) => (
              <span
                key={idx}
                className="inline-block w-[0.65em] text-center overflow-hidden shrink-0"
              >
                {ch}
              </span>
            ))}
          </span>
        </>
      ) : (
        <>
          {prefix}{displayText}
        </>
      )}
    </span>
  );
}
