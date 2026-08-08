'use client';

import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  glass = false,
  onClick
}) => {
  const base = `rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/60 shadow-sm relative overflow-hidden transition-all duration-200 ${glass ? 'glass-panel' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`;

  if (onClick || hoverEffect) {
    return (
      <motion.div
        onClick={onClick}
        whileHover={{ y: -2, scale: 1.01 }}
        transition={{ duration: 0.18 }}
        className={base}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={base}>{children}</div>;
};
