import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', glow = false, hover = true, ...props }) => {
  return (
    <motion.div
      whileHover={hover ? { y: -4, transition: { duration: 0.3 } } : {}}
      className={`glass-card p-6 ${glow ? 'gradient-border' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
