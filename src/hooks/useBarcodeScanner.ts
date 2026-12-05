"use client";

import { useEffect, useRef } from "react";
import { playSuccessBeep, playErrorBeep } from "@/lib/sound";

interface BarcodeScannerOptions {
  onScan: (barcode: string) => void | Promise<void>;
  minChars?: number;
  maxIntervalMs?: number;
  enabled?: boolean;
}

export function useBarcodeScanner({
  onScan,
  minChars = 3,
  maxIntervalMs = 60,
  enabled = true,
}: BarcodeScannerOptions) {
  const bufferRef = useRef<string>("");
  const lastKeyTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    function handleKeyDown(e: KeyboardEvent) {
      // Don't intercept if user is typing in regular text inputs unless it's the barcode rapid stream
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      const now = Date.now();
      const diff = now - lastKeyTimeRef.current;
      lastKeyTimeRef.current = now;

      // Enter terminates the scanner payload
      if (e.key === "Enter") {
        if (bufferRef.current.length >= minChars) {
          e.preventDefault();
          const scannedCode = bufferRef.current.trim();
          bufferRef.current = "";
          try {
            onScan(scannedCode);
            playSuccessBeep();
          } catch {
            playErrorBeep();
          }
        }
        return;
      }

      // If keys arrive slowly (e.g. > 100ms apart), it's human typing, not a scanner
      if (diff > maxIntervalMs) {
        bufferRef.current = "";
      }

      // Only accumulate printable characters
      if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        bufferRef.current += e.key;

        // If it's rapid scanning and user is accidentally focused on a form, prevent corrupting form
        if (bufferRef.current.length > 2 && diff < maxIntervalMs && isInput) {
          // Keep buffering
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, minChars, maxIntervalMs, onScan]);
}
