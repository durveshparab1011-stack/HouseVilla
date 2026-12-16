"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BRAND_TOKENS } from "@/styles/brand-tokens";

export function SplashIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("hv-splash-seen");
      if (!seen) {
        setVisible(true);
        const timer = setTimeout(() => {
          setVisible(false);
          sessionStorage.setItem("hv-splash-seen", "1");
        }, 1500);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem("hv-splash-seen", "1");
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#070D19] text-[#F7F4EC]"
        >
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            <svg viewBox="0 0 80 80" fill="none" className="w-20 h-20">
              <defs>
                <linearGradient id="splash-gold" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F3D58D" />
                  <stop offset="55%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#A67C2E" />
                </linearGradient>
              </defs>
              <rect width="80" height="80" rx="18" fill="#0D1628" stroke="url(#splash-gold)" strokeOpacity="0.45" strokeWidth="1.5" />
              <motion.path
                d="M18 35L40 17L62 35"
                stroke="url(#splash-gold)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: "easeOut" }}
              />
              <motion.path
                d="M27 33V60M53 33V60M27 46.5H53"
                stroke="#F3D58D"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: 0.2, ease: "easeOut" }}
              />
            </svg>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.4 }}
              className="space-y-1.5"
            >
              <h1
                className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.22em] uppercase bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(120deg, #F3D58D 0%, #D4AF37 65%, #A67C2E 100%)",
                }}
              >
                {BRAND_TOKENS.companyName}
              </h1>
              <p className="text-xs tracking-[0.14em] uppercase text-[#94A3B8]">
                {BRAND_TOKENS.subtitle} · Homevilla CRM v2.5.4
              </p>
            </motion.div>

            <button
              type="button"
              onClick={dismiss}
              className="mt-6 text-xs text-[#94A3B8] hover:text-[#F3D58D] border border-white/10 hover:border-[#D4AF37]/40 px-3.5 py-1.5 rounded-full transition-colors"
            >
              Skip intro
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
