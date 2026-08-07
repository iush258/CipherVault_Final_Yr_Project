import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  glass = false,
  gradientBorder = false,
  onClick
}) => {
  const Component = onClick ? motion.div : 'div';
  
  return (
    <Component
      onClick={onClick}
      whileHover={onClick || hoverEffect ? { y: -2, scale: 1.01 } : undefined}
      transition={{ duration: 0.2 }}
      className={`rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/60 shadow-sm relative overflow-hidden ${
        glass ? 'glass-panel' : ''
      } ${
        gradientBorder ? 'before:absolute before:inset-0 before:p-[1px] before:bg-gradient-to-r before:from-blue-500 before:to-sky-400 before:-z-10 before:rounded-xl' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </Component>
  );
};
