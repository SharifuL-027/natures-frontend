import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const farmImage =
  "https://res.cloudinary.com/kpuio2i4/image/upload/v1795673689/cow_prealw.png";

const ModernDairyIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" className="w-11 h-11">
    {/* Milk Pasteurization Tank */}
    <rect
      x="6"
      y="12"
      width="18"
      height="28"
      rx="3"
      stroke="currentColor"
      strokeWidth="2.2"
    />
    <path
      d="M11 12V8H19V12"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M6 20H24"
      stroke="currentColor"
      strokeWidth="2"
      strokeDasharray="3 2"
    />
    <circle cx="15" cy="29" r="3.5" stroke="#1F2A8C" strokeWidth="2" />
    {/* Traditional Milk Can */}
    <path
      d="M29 19H39L41 24V38C41 39.1 40.1 40 39 40H29C27.9 40 27 39.1 27 38V24L29 19Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M30 15H38V19H30V15Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M27 27H41" stroke="#1F2A8C" strokeWidth="2" />
  </svg>
);

const NaturalOrganicIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" className="w-11 h-11">
    {/* Organic Bowl */}
    <path
      d="M8 25H40C40 33.8366 32.8366 41 24 41C15.1634 41 8 33.8366 8 25Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M16 41H32"
      stroke="#1F2A8C"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Fresh Sprout & Organic Leaves */}
    <path
      d="M24 25V12"
      stroke="#1F2A8C"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M24 16C24 10 31 8 35 10C35 15 30 18 24 16Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M24 19C24 13 17 11 13 13C13 18 18 21 24 19Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Natural Grain Dots */}
    <circle cx="17" cy="31" r="1.5" fill="#1F2A8C" />
    <circle cx="24" cy="33" r="1.5" fill="currentColor" />
    <circle cx="31" cy="31" r="1.5" fill="#1F2A8C" />
  </svg>
);

const BestProductsIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" className="w-11 h-11">
    {/* Glass Milk Bottle */}
    <path
      d="M14 9H22V13L25 18V39C25 40.1 24.1 41 23 41H13C11.9 41 11 40.1 11 39V18L14 13V9Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M13 8H23"
      stroke="#1F2A8C"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path d="M11 24H25" stroke="currentColor" strokeWidth="2" />
    <path d="M11 32H25" stroke="currentColor" strokeWidth="2" />
    {/* Fresh Glass of Milk */}
    <path
      d="M30 22H40L38.5 41H31.5L30 22Z"
      stroke="#1F2A8C"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M30.6 28H39.4" stroke="currentColor" strokeWidth="2.2" />
  </svg>
);

const AwardedFarmIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" className="w-11 h-11">
    {/* Rosette Medal Outer */}
    <circle cx="24" cy="20" r="12" stroke="currentColor" strokeWidth="2.2" />
    <circle
      cx="24"
      cy="20"
      r="8"
      stroke="#1F2A8C"
      strokeWidth="1.8"
      strokeDasharray="2.5 2.5"
    />
    {/* Center Star */}
    <path
      d="M24 15.5L25.3 18.2L28.2 18.6L26.1 20.6L26.6 23.5L24 22.1L21.4 23.5L21.9 20.6L19.8 18.6L22.7 18.2L24 15.5Z"
      fill="currentColor"
    />
    {/* Award Ribbons */}
    <path
      d="M18 30.5L15 42L21 38.5L24 42V32"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M30 30.5L33 42L27 38.5L24 42"
      stroke="#1F2A8C"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const features = [
  {
    id: 1,
    Icon: ModernDairyIcon,
    titleLine1: "Modern",
    titleLine2: "Dairy",
  },
  {
    id: 2,
    Icon: NaturalOrganicIcon,
    titleLine1: "Natural &",
    titleLine2: "Organic",
  },
  {
    id: 3,
    Icon: BestProductsIcon,
    titleLine1: "Best",
    titleLine2: "Products",
  },
  {
    id: 4,
    Icon: AwardedFarmIcon,
    titleLine1: "Awarded",
    titleLine2: "Farm",
  },
];

// Gentle wave rise for heading lines and description paragraph
const waveTextVariants = {
  hidden: { opacity: 0, y: 38, x: -14 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [38, -7, 0],
    x: [-14, 2, 0],
    transition: {
      opacity: { duration: 0.5, delay, ease: "easeOut" },
      y: { duration: 0.85, delay, times: [0, 0.65, 1], ease: ["easeOut", "easeInOut"] },
      x: { duration: 0.85, delay, times: [0, 0.65, 1], ease: ["easeOut", "easeInOut"] },
    },
  }),
};

// Staggered wave entrance for the 4 feature blocks
const featureWaveVariants = {
  hidden: { opacity: 0, y: 42, scale: 0.94 },
  visible: (idx = 0) => {
    const delay = 0.5 + idx * 0.13;
    return {
      opacity: 1,
      y: [42, -8, 0],
      scale: [0.94, 1.03, 1],
      transition: {
        opacity: { duration: 0.45, delay, ease: "easeOut" },
        y: { duration: 0.8, delay, times: [0, 0.65, 1], ease: ["easeOut", "easeInOut"] },
        scale: { duration: 0.8, delay, times: [0, 0.65, 1], ease: ["easeOut", "easeInOut"] },
      },
    };
  },
};

// Slight playful tilt-pop for each custom SVG icon as its card arrives
const iconPopVariants = {
  hidden: { opacity: 0, scale: 0.65, rotate: -10 },
  visible: (idx = 0) => {
    const delay = 0.56 + idx * 0.13;
    return {
      opacity: 1,
      scale: [0.65, 1.12, 1],
      rotate: [-10, 4, 0],
      transition: {
        opacity: { duration: 0.38, delay, ease: "easeOut" },
        scale: { duration: 0.72, delay, times: [0, 0.62, 1], ease: ["easeOut", "easeInOut"] },
        rotate: { duration: 0.72, delay, times: [0, 0.62, 1], ease: ["easeOut", "easeInOut"] },
      },
    };
  },
};

// Right-side cow image glides in from bottom-right with a soft settle
const imageEntranceVariants = {
  hidden: { opacity: 0, x: 70, y: 40, scale: 0.9 },
  visible: {
    opacity: 1,
    x: [70, -6, 0],
    y: [40, -8, 0],
    scale: [0.9, 1.02, 1],
    transition: {
      opacity: { duration: 0.6, delay: 0.22, ease: "easeOut" },
      x: { duration: 1.05, delay: 0.22, times: [0, 0.68, 1], ease: ["easeOut", "easeInOut"] },
      y: { duration: 1.05, delay: 0.22, times: [0, 0.68, 1], ease: ["easeOut", "easeInOut"] },
      scale: { duration: 1.05, delay: 0.22, times: [0, 0.68, 1], ease: ["easeOut", "easeInOut"] },
    },
  },
};

const FirmAbout = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, {
    once: true,
    amount: 0.2,
    margin: "0px 0px -80px 0px",
  });

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-20 sm:py-28 bg-[#F7F4EB] overflow-hidden"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8">
          {/* ================= LEFT CONTENT ================= */}
          <div className="lg:col-span-6 text-left">
            {/* Heading (each line waves in separately) */}
            <h2 className="text-3xl md:text-[50px] outfit-bold text-[#1F2A8C] leading-[1.18] tracking-tight">
              <motion.span
                custom={0.04}
                variants={waveTextVariants}
                initial="hidden"
                animate={isInView ? "visible" : "hidden"}
                className="block"
              >
                Know About Our Farm
              </motion.span>
              <motion.span
                custom={0.18}
                variants={waveTextVariants}
                initial="hidden"
                animate={isInView ? "visible" : "hidden"}
                className="block"
              >
                And History
              </motion.span>
            </h2>

            {/* Description Paragraph */}
            <motion.p
              custom={0.34}
              variants={waveTextVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              className="mt-5 text-sm md:text-[18px] text-gray-700 text-justify dm-medium leading-[1.75] max-w-lg"
            >
              We have been working in this industry with trust, purity, and
              honesty. At Nature&apos;s Dairy, every drop of milk and dairy
              product comes from healthy, pasture-raised livestock nurtured with
              natural feed and modern hygienic care to bring wholesome nutrition
              straight to your family.
            </motion.p>

            {/* 4 Custom Illustrated Feature Items */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-5 max-w-lg">
              {features.map((item, idx) => {
                const { Icon } = item;
                return (
                  <motion.div
                    key={item.id}
                    custom={idx}
                    variants={featureWaveVariants}
                    initial="hidden"
                    animate={isInView ? "visible" : "hidden"}
                  >
                    <motion.div
                      whileHover={{ y: -6 }}
                      transition={{ type: "spring", stiffness: 360, damping: 20 }}
                      className="flex flex-col items-start group cursor-default"
                    >
                      {/* Clean Custom SVG Artwork */}
                      <motion.div
                        custom={idx}
                        variants={iconPopVariants}
                        className="text-[#48AD3E] transition-transform duration-300 group-hover:scale-110"
                      >
                        <Icon />
                      </motion.div>

                      {/* Two-line Label */}
                      <h3 className="mt-3.5 text-sm font-bold text-[#1F2A8C] leading-snug group-hover:text-[#48AD3E] transition-colors">
                        {item.titleLine1}
                        <br />
                        {item.titleLine2}
                      </h3>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* ================= RIGHT IMAGE ================= */}
          <motion.div
            variants={imageEntranceVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="lg:col-span-6 relative flex items-center justify-center"
          >
            {/* Subtle Breathing Ambient Glow behind PNG */}
            <motion.div
              aria-hidden="true"
              animate={
                isInView
                  ? { scale: [0.92, 1.06, 0.92], opacity: [0.45, 0.8, 0.45] }
                  : { scale: 0.92, opacity: 0 }
              }
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.9,
              }}
              className="pointer-events-none absolute h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-[#48AD3E]/12 blur-3xl"
            />

            {/* Your Custom Right-Side Image Slot */}
            {farmImage ? (
              <motion.div
                animate={isInView ? { y: [0, -10, 0] } : { y: 0 }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1.2,
                }}
                className="relative z-10 w-full flex justify-center"
              >
                <motion.img
                  whileHover={{ scale: 1.04 }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                  src={farmImage}
                  alt="Nature's Dairy Farm Livestock"
                  className="w-full max-w-105 sm:max-w-115 h-auto object-contain drop-shadow-xl"
                />
              </motion.div>
            ) : (
              <div className="relative z-10 w-full max-w-105 h-85 rounded-2xl border-2 border-dashed border-[#48AD3E]/40 bg-white/60 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
                <span className="px-3 py-1 rounded-full bg-[#48AD3E]/15 text-[#48AD3E] text-xs font-bold">
                  Image Placeholder
                </span>
                <p className="mt-3 text-sm font-bold text-[#1F2A8C]">
                  আপনার PNG ছবিটি এখানে বসবে
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  <code>FirmAbout.jsx</code>-এর ওপরে <code>farmImage</code>
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FirmAbout;