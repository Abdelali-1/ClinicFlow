import { motion } from "framer-motion";

export default function Reveal({ children, delay = 0, y = 20, sx, ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      style={sx}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
