import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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

const splashVariants = {
  hidden: { y: "100%", opacity: 0 },
  visible: {
    y: "12%",
    opacity: 1,
    transition: {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const PromiseSection = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#F7F4EB] pt-20 sm:pt-24 pb-32 sm:pb-40 lg:pb-44">
      {/* ================= BOTTOM-RISING MILK SPLASH PNG LAYER (z-0) ================= */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex items-end justify-center"
      >
        <motion.img
          src={milkSplashImg}
          alt="Pure Milk Splash"
          variants={splashVariants}
          className="block w-[115%] sm:w-[90%] md:w-[80%] max-w-[950px] h-auto object-contain object-bottom select-none drop-shadow-[0_-10px_25px_rgba(31,42,140,0.08)]"
        />
      </motion.div>

      {/* ================= FOREGROUND VISIBLE TEXT LAYER (z-10) ================= */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main 3-Line Headline Sitting Over the Milk Splash */}
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 text-3xl sm:text-5xl md:text-[56px] outfit-bold text-[#1F2A8C] leading-[1.12] tracking-tight drop-shadow-[0_2px_14px_rgba(255,255,255,0.95)]"
        >
          <span className="block">The Nature&apos;s Dairy Promise:</span>
          <span className="block">Quality Milk from</span>
          <span className="block text-[#48AD3E]">Healthy, Happy Cows.</span>
        </motion.h2>

        {/* Supporting Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-5 max-w-2xl rounded-2xl bg-[#F7F4EB]/80 backdrop-blur-xs px-5 py-2.5 text-base sm:text-lg text-[#1F2A8C]/90 dm-medium leading-relaxed"
        >
          Great milk starts with genuine care. Every drop is ethically sourced from well-nourished cows raised in clean, open pastures—delivering unmatched freshness and natural nutrition to your family.
        </motion.p>

        {/* 3 Compact Trust Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          {trustPoints.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 backdrop-blur-xs px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#1F2A8C] shadow-xs"
            >
              <Icon className="h-4 w-4 text-[#48AD3E] shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex justify-center"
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
      </div>
    </section>
  );
};

export default PromiseSection;