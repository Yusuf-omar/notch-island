import { motion } from 'framer-motion';

export default function CloudMascot({ excited = false, size = 20 }) {
  return (
    <motion.svg
      width={size} height={size} viewBox="0 0 32 32"
      animate={excited
        ? { y: [0, -4, 0, -3, 0], x: [0, 2, -2, 0], rotate: [0, -8, 8, 0] }
        : { y: [0, -1.5, 0], x: [0, 1, -1, 0] }}
      transition={{
        duration: excited ? 0.6 : 3.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <ellipse cx="16" cy="20" rx="12" ry="6" fill="#fff" opacity="0.95" />
      <circle cx="10" cy="16" r="5" fill="#fff" opacity="0.95" />
      <circle cx="18" cy="13" r="6" fill="#fff" opacity="0.95" />
      <circle cx="24" cy="17" r="4.5" fill="#fff" opacity="0.95" />
      <circle cx="13" cy="18" r="0.9" fill="#111" />
      <circle cx="20" cy="17" r="0.9" fill="#111" />
      <path d={excited ? 'M14 21 Q16.5 24 19 21' : 'M14 21 Q16.5 22.5 19 21'}
            stroke="#111" strokeWidth="0.8" fill="none" strokeLinecap="round" />
    </motion.svg>
  );
}
