import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const slides = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1920&q=80",
    titleLine1: "Pure, Farm-Fresh",
    titleLine2: "Cow Milk",
    description:
      "100% raw, unadulterated cow milk collected daily from healthy, pasture-raised cows and chilled immediately to lock in natural freshness.",
    primaryBtn: { text: "Order Fresh Milk", link: "/products" },
    secondaryBtn: { text: "Monthly Subscription", link: "/subscribe" },
  },
  {
    id: 2,
    image:
      "https://res.cloudinary.com/nyzot6mf/image/upload/v1797833544/Gemini_Generated_Image_82f8018fa85c6461.jpg",
    titleLine1: "Morning Doorstep",
    titleLine2: "Milk Delivery",
    description:
      "Zero preservatives, zero water added—hygienically sealed fresh cow milk delivered straight from Nature's Dairy farms every morning.",
    primaryBtn: { text: "Start Milk Plan", link: "/subscribe" },
    secondaryBtn: { text: "Contact us", link: "/contacts" },
  },
];

// টেক্সট এবং এলিমেন্টগুলোর স্টেগার অ্যানিমেশন ভ্যারিয়েন্ট
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.2,
    },
  },
  exit: {
    opacity: 0,
    y: -15,
    transition: { duration: 0.35, ease: "easeInOut" },
  },
};

const maskedLineVariants = {
  hidden: { y: "110%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const fadeUpVariants = {
  hidden: { y: 24, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const Hero = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6500);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const currentSlide = slides[currentIndex];

  return (
    <section className="relative w-full  h-135 sm:h-160 lg:h-180 overflow-hidden select-none bg-[#101854]">
      {/* Background Image with Ken Burns Slow Zoom + Crossfade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 0.9, ease: "easeInOut" },
            scale: { duration: 6.5, ease: "linear" },
          }}
          className="absolute inset-0"
        >
          <img
            src={currentSlide.image}
            alt={currentSlide.titleLine1}
            className="w-full h-full object-cover object-center"
          />
          {/* Rich Gradient Overlay for Better Contrast */}
          <div className="absolute inset-0 bg-linear-to-b from-black/45 via-black/35 to-black/55" />
        </motion.div>
      </AnimatePresence>

      {/* Center Animated Content */}
      <div className="relative z-10 h-full max-w-5xl mx-auto px-6 flex flex-col items-center justify-center text-center pb-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex flex-col items-center"
          >
            {/* Masked Headline Reveal */}
            <h1 className="text-4xl md:text-[70px] outfit-bold text-gray-50 leading-[1.12] tracking-tight drop-shadow-sm">
              <span className="block overflow-hidden pb-1">
                <motion.span variants={maskedLineVariants} className="block">
                  {currentSlide.titleLine1}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span variants={maskedLineVariants} className="block">
                  {currentSlide.titleLine2}
                </motion.span>
              </span>
            </h1>

            {/* Subtitle Fade-Up */}
            <motion.p
              variants={fadeUpVariants}
              className="mt-4 max-w-2xl md:text-[20px] text-base text-white dm-medium leading-relaxed drop-shadow-xs"
            >
              {currentSlide.description}
            </motion.p>

            {/* Interactive Spring Action Buttons (Logo Green & Royal Navy) */}
{/* Interactive Bottom-Center Circle Fill Action Buttons */}
<motion.div
  variants={fadeUpVariants}
  className="mt-8 sm:mt-9 flex flex-wrap items-center justify-center gap-4 sm:gap-5"
>
  {/* Primary Button: Leaf Green -> Hover করলে নিচের মাঝখান থেকে Warm Cream/White উঠবে */}
  <motion.div
    whileHover={{ scale: 1.04, y: -2 }}
    whileTap={{ scale: 0.96 }}
    transition={{ type: "spring", stiffness: 400, damping: 17 }}
  >
    <Link
      to={currentSlide.primaryBtn.link}
      className="group relative inline-flex items-center justify-center overflow-hidden min-w-38.75 sm:min-w-42.5 px-7 py-3.5 rounded-full bg-[#48AD3E] text-white hover:text-[#1F2A8C] text-sm font-bold shadow-lg shadow-black/20 transition-colors duration-300"
    >
      {/* নিচের মাঝখান (bottom-0 left-1/2) থেকে গোল হয়ে ওপরে ছড়িয়ে যাওয়ার লেয়ার */}
      <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#F7F4EB] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />

      {/* বাটনের লেখা */}
      <span className="relative z-10">{currentSlide.primaryBtn.text}</span>
    </Link>
  </motion.div>

  {/* Secondary Button: Royal Navy -> Hover করলে নিচের মাঝখান থেকে Golden Yellow উঠবে */}
  <motion.div
    whileHover={{ scale: 1.04, y: -2 }}
    whileTap={{ scale: 0.96 }}
    transition={{ type: "spring", stiffness: 400, damping: 17 }}
  >
    <Link
      to={currentSlide.secondaryBtn.link}
      className="group relative inline-flex items-center justify-center overflow-hidden min-w-38.75 sm:min-w-42.5 px-7 py-3.5 rounded-full bg-[#1F2A8C] text-white hover:text-[#1F2A8C] text-sm font-bold shadow-lg shadow-black/20 transition-colors duration-300"
    >
      {/* নিচের মাঝখান (bottom-0 left-1/2) থেকে গোল হয়ে ওপরে ছড়িয়ে যাওয়ার লেয়ার */}
      <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#E5B95C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />

      {/* বাটনের লেখা */}
      <span className="relative z-10">{currentSlide.secondaryBtn.text}</span>
    </Link>
  </motion.div>
</motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Left Circular Arrow Button with Spring Hover */}
      <motion.button
        onClick={prevSlide}
        whileHover={{ scale: 1.12, x: -2 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        aria-label="Previous slide"
        className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 text-[#1F2A8C] flex items-center justify-center shadow-lg hover:bg-[#48AD3E] hover:text-white transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
      </motion.button>

      {/* Right Circular Arrow Button with Spring Hover */}
      <motion.button
        onClick={nextSlide}
        whileHover={{ scale: 1.12, x: 2 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        aria-label="Next slide"
        className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 text-[#1F2A8C] flex items-center justify-center shadow-lg hover:bg-[#48AD3E] hover:text-white transition-colors cursor-pointer"
      >
        <ChevronRight className="w-5 h-5 stroke-[2.5]" />
      </motion.button>

      {/* Slide Indicator Dots (Above Wave) */}
      <div className="absolute bottom-16 sm:bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentIndex
                ? "w-8 bg-[#48AD3E]"
                : "w-2.5 bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>

      {/* Bottom Organic Wave Divider */}
      <div className="absolute -bottom-px left-0 w-full overflow-hidden leading-none z-20 pointer-events-none">
        <svg
          viewBox="0 0 1440 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-13.75 sm:h-21.25 lg:h-26.25"
          preserveAspectRatio="none"
        >
          <path
            d="M0,70 C240,105 420,25 650,25 C880,25 1020,95 1230,75 C1340,65 1400,50 1440,52 L1440,110 L0,110 Z"
            fill="#F7F4EB"
          />
        </svg>
      </div>
    </section>
  );
};

export default Hero;