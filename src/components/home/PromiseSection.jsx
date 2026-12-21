import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { ShieldCheck, HeartHandshake, Sparkles, ArrowRight } from "lucide-react";

const milkSplashImg =
  "https://res.cloudinary.com/kpuio2i4/image/upload/v1796533654/3d-white-liquid-splash-isolated_stophe.png";

const trustPoints = [
  {
    icon: HeartHandshake,
    text: "Pasture-Raised & Stress-Free Cattle",
  },
  {
    icon: ShieldCheck,
    text: "100% Pure, Zero Preservatives",
  },
  {
    icon: Sparkles,
    text: "Morning Chilled & Hygienically Sealed",
  },
];

// Bottom milk splash rises with a subtle liquid crest before settling
const splashVariants = {
  hidden: { y: "100%", opacity: 0, scale: 0.92 },
  visible: {
    y: ["100%", "6%", "12%"],
    opacity: 1,
    scale: [0.92, 1.03, 1],
    transition: {
      opacity: { duration: 0.55, delay: 0.1, ease: "easeOut" },
      y: {
        duration: 1.15,
        delay: 0.1,
        times: [0, 0.68, 1],
        ease: ["easeOut", "easeInOut"],
      },
      scale: {
        duration: 1.15,
        delay: 0.1,
        times: [0, 0.68, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  },
};

// Soft wave rise for headline lines
const waveTextVariants = {
  hidden: { opacity: 0, y: 36, x: -12 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [36, -7, 0],
    x: [-12, 2, 0],
    transition: {
      opacity: { duration: 0.48, delay, ease: "easeOut" },
      y: {
        duration: 0.84,
        delay,
        times: [0, 0.65, 1],
        ease: ["easeOut", "easeInOut"],
      },
      x: {
        duration: 0.84,
        delay,
        times: [0, 0.65, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

// Gentle wave rise for paragraph and CTA wrapper
const waveBlockVariants = {
  hidden: { opacity: 0, y: 34, x: -10 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [34, -6, 0],
    x: [-10, 2, 0],
    transition: {
      opacity: { duration: 0.48, delay, ease: "easeOut" },
      y: {
        duration: 0.82,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
      x: {
        duration: 0.82,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

// One-by-one wave pop for trust pills
const pillWaveVariants = {
  hidden: { opacity: 0, y: 32, scale: 0.92 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [32, -7, 0],
    scale: [0.92, 1.03, 1],
    transition: {
      opacity: { duration: 0.42, delay, ease: "easeOut" },
      y: {
        duration: 0.78,
        delay,
        times: [0, 0.65, 1],
        ease: ["easeOut", "easeInOut"],
      },
      scale: {
        duration: 0.78,
        delay,
        times: [0, 0.65, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

// Subtle pop for icons inside the trust pills
const iconPopVariants = {
  hidden: { opacity: 0, scale: 0.6, rotate: -14 },
  visible: (delay = 0) => ({
    opacity: 1,
    scale: [0.6, 1.15, 1],
    rotate: [-14, 5, 0],
    transition: {
      opacity: { duration: 0.35, delay, ease: "easeOut" },
      scale: {
        duration: 0.65,
        delay,
        times: [0, 0.62, 1],
        ease: ["easeOut", "easeInOut"],
      },
      rotate: {
        duration: 0.65,
        delay,
        times: [0, 0.62, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

const PromiseSection = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, {
    once: true,
    amount: 0.15,
    margin: "0px 0px -80px 0px",
  });

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-white pt-20 sm:pt-24 pb-32 sm:pb-40 lg:pb-44"
    >
      {/* ================= BOTTOM-RISING MILK SPLASH PNG LAYER (z-0) ================= */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex items-end justify-center">
        <motion.div
          variants={splashVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="flex w-full items-end justify-center origin-bottom"
        >
          <motion.img
            src={milkSplashImg}
            alt="Pure Milk Splash"
            animate={
              isInView
                ? { y: [0, -7, 0], scale: [1, 1.015, 1] }
                : { y: 0, scale: 1 }
            }
            transition={{
              duration: 5.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.35,
            }}
            className="block w-[115%] sm:w-[90%] md:w-[80%] max-w-237.5 h-auto object-contain object-bottom select-none drop-shadow-[0_-10px_25px_rgba(31,42,140,0.08)]"
          />
        </motion.div>
      </div>

      {/* ================= FOREGROUND VISIBLE TEXT LAYER (z-10) ================= */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main 3-Line Headline Sitting Over the Milk Splash */}
        <h2 className="mt-5 text-3xl sm:text-5xl md:text-[56px] outfit-bold text-[#1F2A8C] leading-[1.12] tracking-tight drop-shadow-[0_2px_14px_rgba(255,255,255,0.95)]">
          <motion.span
            custom={0.05}
            variants={waveTextVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="block"
          >
            The Nature&apos;s Dairy Promise:
          </motion.span>
          <motion.span
            custom={0.18}
            variants={waveTextVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="block"
          >
            Quality Milk from
          </motion.span>
          <motion.span
            custom={0.31}
            variants={waveTextVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="block text-[#48AD3E]"
          >
            Healthy, Happy Cows.
          </motion.span>
        </h2>

        {/* Supporting Description */}
        <motion.p
          custom={0.44}
          variants={waveBlockVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mx-auto mt-5 max-w-2xl rounded-2xl bg-[#F7F4EB]/80 backdrop-blur-xs px-5 py-2.5 text-base sm:text-lg text-[#1F2A8C]/90 dm-medium leading-relaxed"
        >
          Great milk starts with genuine care. Every drop is ethically sourced from well-nourished cows raised in clean, open pastures—delivering unmatched freshness and natural nutrition to your family.
        </motion.p>

        {/* 3 Compact Trust Pills */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {trustPoints.map(({ icon: Icon, text }, idx) => (
            <motion.div
              key={text}
              custom={0.56 + idx * 0.12}
              variants={pillWaveVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
            >
              <motion.div
                whileHover={{ y: -3, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 backdrop-blur-xs px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#1F2A8C] shadow-xs"
              >
                <motion.span
                  custom={0.64 + idx * 0.12}
                  variants={iconPopVariants}
                  initial="hidden"
                  animate={isInView ? "visible" : "hidden"}
                  className="inline-flex shrink-0"
                >
                  <Icon className="h-4 w-4 text-[#48AD3E]" />
                </motion.span>
                <span>{text}</span>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          custom={0.94}
          variants={waveBlockVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-9 flex justify-center"
        >
          <motion.div
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <Link
              to="/about"
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-[#1F2A8C] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1F2A8C]/20 transition-colors duration-300"
            >
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#48AD3E] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
              <span className="relative z-10">Discover Our Farm</span>
              <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default PromiseSection;