"use client";

import { LazyMotion, domAnimation, m, MotionConfig } from "framer-motion";

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        {/* só desloca: o conteúdo nunca fica invisível se o script demorar */}
        <m.div initial={{ y: 8 }} animate={{ y: 0 }} transition={{ duration: 0.25 }}>{children}</m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
