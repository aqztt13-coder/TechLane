import { useEffect, useRef, useState } from 'react';
import {
  isKeyboardInputElement,
  isViewportKeyboardOpen,
  scrollFocusedFieldIntoView,
} from '../utils/keyboard';

export function useMobileKeyboard(): boolean {
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isViewportShrunk, setIsViewportShrunk] = useState(false);
  const baselineHeightRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerHeight : 0
  );
  const lastWidthRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerWidth : 0
  );
  const blurTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateViewportKeyboardState = () => {
      const currentWidth = window.innerWidth;
      const currentHeight = window.innerHeight;

      if (Math.abs(currentWidth - lastWidthRef.current) > 10) {
        lastWidthRef.current = currentWidth;
        baselineHeightRef.current = currentHeight;
      } else if (currentHeight > baselineHeightRef.current) {
        baselineHeightRef.current = currentHeight;
      }

      const vvHeight = window.visualViewport?.height ?? currentHeight;
      setIsViewportShrunk(
        isViewportKeyboardOpen(
          vvHeight,
          baselineHeightRef.current,
          currentWidth < 1024
        )
      );
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (!isKeyboardInputElement(e.target)) return;
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
      setIsInputFocused(true);
      if (window.innerWidth < 1024) {
        scrollFocusedFieldIntoView(e.target);
      }
    };

    const handleFocusOut = () => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
      }
      blurTimerRef.current = window.setTimeout(() => {
        blurTimerRef.current = null;
        if (!isKeyboardInputElement(document.activeElement)) {
          setIsInputFocused(false);
        }
      }, 80);
    };

    updateViewportKeyboardState();

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    window.addEventListener('resize', updateViewportKeyboardState);
    window.visualViewport?.addEventListener('resize', updateViewportKeyboardState);

    return () => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
      }
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      window.removeEventListener('resize', updateViewportKeyboardState);
      window.visualViewport?.removeEventListener(
        'resize',
        updateViewportKeyboardState
      );
    };
  }, []);

  return isInputFocused || isViewportShrunk;
}
