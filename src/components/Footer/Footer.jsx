import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { ChevronUp } from "lucide-react";

const socialLinks = [
  {
    label: "Twitter",
    href: "https://twitter.com",
    size: "w-3.5 h-3.5",
    d: "M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61596770975871",
    size: "w-3.5 h-3.5",
    d: "M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z",
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    size: "w-3.5 h-3.5",
    d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z",
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    size: "w-4 h-4",
    d: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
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

        {/* ================= CIRCULAR SOCIAL MEDIA ICONS ================= */}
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

        {/* Copyright Text */}
        <motion.div
          custom={0.78}
          variants={waveBlockVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="relative z-10 max-w-6xl mx-auto px-4 text-center text-xs sm:text-[13px] text-white/85"
        >
          <Link to="/" className="text-[#68D35E] font-bold hover:underline">
            Nature&apos;s Dairy
          </Link>{" "}
          © All Rights Reserved - {new Date().getFullYear()} - Developed by{" "}
          <a
            href="https://genesysltd.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#68D35E] font-bold hover:underline"
          >
            Genesys
          </a>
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