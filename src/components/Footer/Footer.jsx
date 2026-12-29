import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { ChevronUp } from "lucide-react";

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61596770975871",
    size: "w-3.5 h-3.5",
    d: "M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/8801332544429",
    size: "w-4 h-4",
    d: "M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07s.89 2.39 1.01 2.56c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.17-.48-.29z",
  },
];

// Top green gradient line expands outward from center
const accentLineVariants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  },
};

// Logo pill rises with a gentle crest and soft scale pop
const logoPopVariants = {
  hidden: { opacity: 0, y: 34, scale: 0.88 },
  visible: {
    opacity: 1,
    y: [34, -8, 0],
    scale: [0.88, 1.04, 1],
    transition: {
      opacity: { duration: 0.48, delay: 0.08, ease: "easeOut" },
      y: {
        duration: 0.85,
        delay: 0.08,
        times: [0, 0.65, 1],
        ease: ["easeOut", "easeInOut"],
      },
      scale: {
        duration: 0.85,
        delay: 0.08,
        times: [0, 0.65, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  },
};

// Soft wave rise for description and copyright line
const waveBlockVariants = {
  hidden: { opacity: 0, y: 28, x: -8 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [28, -5, 0],
    x: [-8, 2, 0],
    transition: {
      opacity: { duration: 0.48, delay, ease: "easeOut" },
      y: {
        duration: 0.8,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
      x: {
        duration: 0.8,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

// Staggered wave entrance for the 3 contact columns
const contactWaveVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: (idx = 0) => {
    const delay = 0.34 + idx * 0.12;
    return {
      opacity: 1,
      y: [32, -6, 0],
      transition: {
        opacity: { duration: 0.45, delay, ease: "easeOut" },
        y: {
          duration: 0.78,
          delay,
          times: [0, 0.66, 1],
          ease: ["easeOut", "easeInOut"],
        },
      },
    };
  },
};

// One-by-one pop with subtle rotate for circular social icons
const socialPopVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.6, rotate: -12 },
  visible: (idx = 0) => {
    const delay = 0.58 + idx * 0.08;
    return {
      opacity: 1,
      y: [22, -6, 0],
      scale: [0.6, 1.14, 1],
      rotate: [-12, 4, 0],
      transition: {
        opacity: { duration: 0.38, delay, ease: "easeOut" },
        y: {
          duration: 0.68,
          delay,
          times: [0, 0.62, 1],
          ease: ["easeOut", "easeInOut"],
        },
        scale: {
          duration: 0.68,
          delay,
          times: [0, 0.62, 1],
          ease: ["easeOut", "easeInOut"],
        },
        rotate: {
          duration: 0.68,
          delay,
          times: [0, 0.62, 1],
          ease: ["easeOut", "easeInOut"],
        },
      },
    };
  },
};

// Bottom dark wave layer glides up cleanly with its solid fill attached
const bottomWaveVariants = {
  hidden: { y: 32, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.9,
      delay: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const Footer = () => {
  const footerRef = useRef(null);
  const isInView = useInView(footerRef, {
    once: true,
    amount: 0.1,
  });

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer
      ref={footerRef}
      className="relative w-full bg-[#1F2A8C] text-white pt-16 sm:pt-20 overflow-hidden"
    >
      {/* Subtle Top Border Accent */}
      <motion.div
        variants={accentLineVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-[#1F2A8C] via-[#48AD3E] to-[#1F2A8C] origin-center"
      />

      {/* ================= MAIN CENTERED CONTENT ================= */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        {/* Centered Brand Logo (White pill container so your logo pops cleanly) */}
        <motion.div
          variants={logoPopVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          <Link
            to="/"
            className="inline-flex items-center justify-center bg-white px-5 py-2.5 rounded-2xl shadow-md hover:scale-105 transition-transform duration-200"
          >
            <img
              src="https://res.cloudinary.com/kpuio2i4/image/upload/v1795672744/PNG_01_s1fvuu.png"
              alt="Nature's Dairy"
              className="h-14 md:h-30 w-auto object-contain"
            />
          </Link>
        </motion.div>

        {/* Short Brand Description */}
        <motion.p
          custom={0.22}
          variants={waveBlockVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-6 max-w-lg text-xs sm:text-sm text-white/80 dm-medium leading-relaxed"
        >
          100% pure, unprocessed cow milk collected fresh every morning from
          our healthy pasture-raised farm cattle and delivered straight to your
          doorstep.
        </motion.p>

        {/* ================= 3-COLUMN CONTACT INFO WITH DIVIDERS ================= */}
        <div className="mt-10 sm:mt-12 w-full grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 items-center">
          {/* Column 1: Write us */}
          <motion.div
            custom={0}
            variants={contactWaveVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="flex flex-col items-center px-4"
          >
            <h4 className="text-sm font-bold text-[#68D35E] tracking-wide">
              Write us
            </h4>
            <a
              href="mailto:support@naturesdairy.com"
              className="mt-2 text-sm font-semibold text-white hover:text-[#68D35E] transition-colors"
            >
              support@naturesdairy.com
            </a>
          </motion.div>

          {/* Column 2: Address (With Left & Right Vertical Dividers on Desktop) */}
          <motion.div
            custom={1}
            variants={contactWaveVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="flex flex-col items-center px-4 md:border-x md:border-white/20 py-1"
          >
            <h4 className="text-sm font-bold text-[#68D35E] tracking-wide">
              Address
            </h4>
            <p className="mt-2 text-sm font-semibold text-white">
              Ground Floor, Era Tower, 147/D Green Rd, Dhaka-1215, Bangladesh
            </p>
          </motion.div>

          {/* Column 3: Phone */}
          <motion.div
            custom={2}
            variants={contactWaveVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="flex flex-col items-center px-4"
          >
            <h4 className="text-sm font-bold text-[#68D35E] tracking-wide">
              Phone
            </h4>
            <a
              href="tel:+8801332544429"
              className="mt-2 text-sm font-semibold text-white hover:text-[#68D35E] transition-colors"
            >
              +8801332-544429
            </a>
          </motion.div>
        </div>

        {/* ================= CIRCULAR SOCIAL MEDIA ICONS (Facebook & WhatsApp) ================= */}
        <div className="mt-10 sm:mt-12 flex items-center justify-center gap-3.5">
          {socialLinks.map((s, idx) => (
            <motion.div
              key={s.label}
              custom={idx}
              variants={socialPopVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
            >
              <motion.a
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="w-9 h-9 rounded-full bg-[#48AD3E] text-white flex items-center justify-center hover:bg-white hover:text-[#1F2A8C] transition-colors shadow-sm"
              >
                <svg className={`${s.size} fill-current`} viewBox="0 0 24 24">
                  <path d={s.d} />
                </svg>
              </motion.a>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ================= BOTTOM DARK WAVE + COPYRIGHT BAR ================= */}
      <div className="relative mt-12 sm:mt-16 pt-12 pb-7">
        {/* Wave SVG + Solid Fill grouped so they glide up together seamlessly */}
        <motion.div
          variants={bottomWaveVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Darker Navy Wave Overlay matching reference */}
          <div className="absolute top-0 left-0 w-full overflow-hidden leading-none pointer-events-none">
            <motion.svg
              animate={isInView ? { scaleY: [1, 1.06, 1] } : { scaleY: 1 }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.2,
              }}
              viewBox="0 0 1440 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-22.5 sm:h-28.75 origin-bottom"
              preserveAspectRatio="none"
            >
              <path
                d="M0,45 C260,85 450,5 720,35 C990,65 1190,15 1440,40 L1440,120 L0,120 Z"
                fill="#161F6D"
              />
            </motion.svg>
          </div>

          {/* Solid Darker Navy Fill underneath wave for mobile wrapping */}
          <div className="absolute inset-0 top-12 bg-[#161F6D] z-0" />
        </motion.div>

        {/* Copyright Left & Developed By Right */}
        <motion.div
          custom={0.78}
          variants={waveBlockVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs sm:text-[13px] text-white/85"
        >
          <p>
            <Link to="/" className="text-[#68D35E] font-bold hover:underline">
              Nature&apos;s Dairy
            </Link>{" "}
            © All Rights Reserved - {new Date().getFullYear()}
          </p>

          <p>
            Developed by{" "}
            <a
              href="https://genesysltd.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#68D35E] font-medium hover:underline"
            >
              Genesys
            </a>
          </p>
        </motion.div>
      </div>

      {/* ================= SCROLL TO TOP FLOATING BUTTON ================= */}
      <motion.button
        onClick={scrollToTop}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        aria-label="Scroll to top"
        className="group fixed bottom-5 right-5 z-40 w-10 h-10 rounded-full bg-[#F7F4EB] text-[#1F2A8C] border border-[#48AD3E]/30 shadow-lg flex items-center justify-center hover:bg-[#48AD3E] hover:text-white transition-colors cursor-pointer"
      >
        <ChevronUp className="w-5 h-5 stroke-[2.5] transition-transform duration-200 group-hover:-translate-y-0.5" />
      </motion.button>
    </footer>
  );
};

export default Footer;