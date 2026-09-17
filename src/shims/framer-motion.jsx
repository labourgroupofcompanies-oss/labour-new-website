import React from 'react';

export const AnimatePresence = ({ children }) => children;

export const useReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const createMotionComponent = (TagName) => {
  const Component = React.forwardRef(({ 
    animate, 
    initial, 
    exit, 
    transition, 
    variants, 
    whileHover, 
    whileTap, 
    viewport, 
    ...props 
  }, ref) => {
    // Strip out all Framer Motion animation props to avoid console warnings in the browser DOM
    return <TagName ref={ref} {...props} />;
  });
  Component.displayName = `motion.${TagName}`;
  return Component;
};

export const motion = new Proxy({}, {
  get(target, prop) {
    if (typeof prop === 'string') {
      return createMotionComponent(prop);
    }
    return undefined;
  }
});
