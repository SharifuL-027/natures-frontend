import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  ShieldCheck,
  Truck,
} from "lucide-react";

const bannerImage =
  "https://res.cloudinary.com/nyzot6mf/image/upload/v1797851908/image.png_794662d9_2K.jpg";

const subscriptionFeatures = [
  {
    title: "Everyday Delivery",
    subtitle: "Fresh raw cow milk delivered to your doorstep everyday",
    icon: Truck,
  },
  {
    title: "Monthly Cow Milk Plan",
    subtitle: "Save up to 10% on flexible 30-day plans",
    icon: CalendarCheck,
  },
  {
    title: "Pure & Natural",
    subtitle: "100% preservative-free & hygienically sealed",
    icon: ShieldCheck,
  },
  {
    title: "Pause or Skip Anytime",
    subtitle: "One-click calendar control when traveling",
    icon: CalendarClock,
  },
];

// Left navy panel slides down from top
const leftPanelVariants = {
  hidden: { opacity: 0, y: -85 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.95, ease: [0.33, 1, 0.68, 1] },
  },
};

// Right image panel slides up from bottom
const rightPanelVariants = {
  hidden: { opacity: 0, y: 85 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.95, ease: [0.33, 1, 0.68, 1] },
  },
};

// Subtle zoom settle on the photo inside the right panel
const imageZoomVariants = {
  hidden: { scale: 1.08 },
  visible: {
    scale: 1,
    transition: { duration: 1.35, ease: [0.33, 1, 0.68, 1] },
  },
};

// Each text item rises up one by one after the panels start arriving
const textItemVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay: 0.45 + index * 0.14,
      ease: [0.33, 1, 0.68, 1],
    },
  }),
};

const SubscriptionBanner = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#F7F4EB]">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25, margin: "0px 0px -80px 0px" }}
        className="grid w-full grid-cols-1 lg:min-h-[640px] lg:grid-cols-2"
      >
        {/* ================= LEFT PANEL: BRAND NAVY CONTENT (from top) ================= */}
        <motion.div
          variants={leftPanelVariants}
          className="relative flex items-center overflow-hidden bg-[#1F2A8C] px-6 py-16 sm:px-10 sm:py-20 lg:py-24 lg:pl-10 lg:pr-14 xl:pr-20"
        >
          {/* Subtle Organic Wave Backdrop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M-60,0 C140,110 260,60 390,190 C520,320 690,260 860,120 L860,0 Z"
              fill="#172071"
              fillOpacity="0.65"
            />
            <path
              d="M-40,620 C120,520 260,690 470,580 C650,485 730,540 860,460 L860,840 L-40,840 Z"
              fill="#151D66"
              fillOpacity="0.7"
            />
            <circle
              cx="680"
              cy="180"
              r="210"
              fill="#48AD3E"
              fillOpacity="0.06"
            />
          </svg>

          {/* Content Container */}
          <div className="relative z-10 mx-auto w-full max-w-xl lg:mx-0 lg:ml-auto lg:max-w-[590px]">
            {/* Eyebrow */}
            <motion.p
              custom={0}
              variants={textItemVariants}
              className="text-xs font-bold uppercase tracking-[0.2em] text-[#68D35E]"
            >
              Milk Subscription
            </motion.p>

            {/* Bold Uppercase Headline */}
            <motion.h2
              custom={1}
              variants={textItemVariants}
              className="mt-3.5 text-3xl sm:text-4xl lg:text-[42px] outfit-bold uppercase leading-[1.12] tracking-tight text-white"
            >
              Pure Cow Milk on a
              <br className="hidden sm:block" /> Monthly Subscription
            </motion.h2>

            {/* Supporting Copy */}
            <motion.p
              custom={2}
              variants={textItemVariants}
              className="mt-5 max-w-[540px] text-sm sm:text-[15.5px] leading-relaxed text-white/80 dm-medium"
            >
              Subscribe once and get 100% pure, farm-fresh cow milk delivered to
              your doorstep every morning. Choose your daily quantity, customize
              delivery days, and pause or skip anytime with zero hassle.
            </motion.p>

            {/* Static 2x2 Feature Grid (each rises one by one) */}
            <div className="mt-9 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {subscriptionFeatures.map((item, idx) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    custom={3 + idx}
                    variants={textItemVariants}
                    className="text-left"
                  >
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#151D66] text-[#68D35E]">
                      <Icon className="h-5 w-5 stroke-[1.9]" />
                    </div>

                    <h3 className="mt-3.5 text-[15.5px] outfit-bold leading-snug text-white">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-[13px] leading-relaxed text-white/75 dm-medium">
                      {item.subtitle}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Pill CTA Button */}
            <motion.div
              custom={7}
              variants={textItemVariants}
              className="mt-10"
            >
              <Link
                to="/subscribe"
                className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[#48AD3E] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-black/20 transition-colors duration-300 hover:text-[#1F2A8C]"
              >
                <span className="pointer-events-none absolute left-1/2 bottom-0 h-72 w-72 -translate-x-1/2 translate-y-1/2 scale-0 rounded-full bg-white transition-transform duration-500 ease-out group-hover:scale-125" />
                <span className="relative z-10">
                  Explore Monthly Subscription
                </span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* ================= RIGHT PANEL: SINGLE PHOTO (from bottom) ================= */}
        <motion.div
          variants={rightPanelVariants}
          className="relative min-h-[360px] w-full overflow-hidden bg-[#F7F4EB] sm:min-h-[460px] lg:min-h-full"
        >
          <motion.img
            variants={imageZoomVariants}
            src={bannerImage}
            alt="Fresh cow milk delivery"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default SubscriptionBanner;