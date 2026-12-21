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

// Slide wrapper handles smooth exit so all letters clear together quickly
const contentVariants = {
  hidden: { opacity: 1 },
  visible: { opacity: 1 },
  exit: {
    opacity: 0,
    y: -14,
    transition: { duration: 0.28, ease: "easeInOut" },
  },
};

const buttonsVariants = {
  hidden: { y: 26, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.6,
      delay: 1.05,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

// Word-safe letter-by-letter masked reveal for headline lines
const AnimatedLetters = ({ text, startDelay = 0, charStep = 0.042 }) => {
  const words = text.split(" ");
  let runningIndex = 0;

  return words.map((word, wordIdx) => {
    const chars = Array.from(word);
    const wordStart = runningIndex;
    runningIndex += chars.length + 0.6;

    return (
      <span
        key={`${word}-${wordIdx}`}
        className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0"
      >
        {chars.map((char, charIdx) => (
          <span
            key={`${char}-${charIdx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <motion.span
              variants={{
                hidden: { y: "108%", opacity: 0, rotate: 6 },
                visible: {
                  y: "0%",
                  opacity: 1,
                  rotate: 0,
                  transition: {
                    duration: 0.52,
                    delay: startDelay + (wordStart + charIdx) * charStep,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
              className="inline-block origin-bottom-left"
            >
              {char}
            </motion.span>
          </span>
        ))}
      </span>
    );
  });
};

// Smooth word-by-word ripple for subtitle paragraph
const AnimatedWords = ({ text, startDelay = 0.72, wordStep = 0.025 }) => {
  const words = text.split(" ");

  return words.map((word, idx) => (
    <span
      key={`${word}-${idx}`}
      className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0 pb-[0.08em] -mb-[0.08em]"
    >
      <motion.span
        variants={{
          hidden: { y: "105%", opacity: 0 },
          visible: {
            y: "0%",
            opacity: 1,
            transition: {
              duration: 0.42,
              delay: startDelay + idx * wordStep,
              ease: [0.22, 1, 0.36, 1],
            },
          },
        }}
        className="inline-block"
      >
        {word}
      </motion.span>
    </span>
  ));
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
      setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6500);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const currentSlide = slides[currentIndex];

  return (
    <section className="relative w-full h-135 sm:h-160 lg:h-180 overflow-x-clip select-none bg-[#101854]">
      {/* Background Image clipped inside its own layer so Ken Burns zoom stays contained */}
      <div className="absolute inset-0 overflow-hidden">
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
      </div>

      {/* Center Animated Content */}
      <div className="relative z-10 h-full max-w-5xl mx-auto px-14 sm:px-16 flex flex-col items-center justify-center text-center pb-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex flex-col items-center"
          >
            {/* Letter-by-Letter Headline Reveal */}
            <h1
              aria-label={`${currentSlide.titleLine1} ${currentSlide.titleLine2}`}
              className="text-4xl md:text-[70px] outfit-bold text-gray-50 leading-[1.12] tracking-tight drop-shadow-sm"
            >
              <span aria-hidden="true" className="block">
                <AnimatedLetters
                  text={currentSlide.titleLine1}
                  startDelay={0.15}
                  charStep={0.04}
                />
              </span>
              <span aria-hidden="true" className="block">
                <AnimatedLetters
                  text={currentSlide.titleLine2}
                  startDelay={0.55}
                  charStep={0.04}
                />
              </span>
            </h1>

            {/* Subtitle Word-by-Word Ripple */}
            <p
              aria-label={currentSlide.description}
              className="mt-4 max-w-2xl md:text-[20px] text-base text-white dm-medium leading-relaxed drop-shadow-xs"
            >
              <span aria-hidden="true">
                <AnimatedWords
                  text={currentSlide.description}
                  startDelay={0.72}
                  wordStep={0.025}
                />
              </span>
            </p>

            {/* Interactive Bottom-Center Circle Fill Action Buttons */}
            <motion.div
              variants={buttonsVariants}
              className="mt-8 sm:mt-9 flex flex-wrap items-center justify-center gap-4 sm:gap-5"
            >
              {/* Primary Button */}
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Link
                  to={currentSlide.primaryBtn.link}
                  className="group relative inline-flex items-center justify-center overflow-hidden min-w-38.75 sm:min-w-42.5 px-7 py-3.5 rounded-full bg-[#48AD3E] text-white hover:text-[#1F2A8C] text-sm font-bold shadow-lg shadow-black/20 transition-colors duration-300"
                >
                  <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#F7F4EB] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
                  <span className="relative z-10">{currentSlide.primaryBtn.text}</span>
                </Link>
              </motion.div>

              {/* Secondary Button */}
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Link
                  to={currentSlide.secondaryBtn.link}
                  className="group relative inline-flex items-center justify-center overflow-hidden min-w-38.75 sm:min-w-42.5 px-7 py-3.5 rounded-full bg-[#1F2A8C] text-white hover:text-[#1F2A8C] text-sm font-bold shadow-lg shadow-black/20 transition-colors duration-300"
                >
                  <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#E5B95C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
                  <span className="relative z-10">{currentSlide.secondaryBtn.text}</span>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Left Circular Arrow Button */}
      <motion.button
        onClick={prevSlide}
        whileHover={{ scale: 1.12, x: -2 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        aria-label="Previous slide"
        className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 text-[#1F2A8C] flex items-center justify-center shadow-lg hover:bg-[#48AD3E] hover:text-white transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
      </motion.button>

      {/* Right Circular Arrow Button */}
      <motion.button
        onClick={nextSlide}
        whileHover={{ scale: 1.12, x: 2 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        aria-label="Next slide"
        className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 text-[#1F2A8C] flex items-center justify-center shadow-lg hover:bg-[#48AD3E] hover:text-white transition-colors cursor-pointer"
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

      {/* Bottom Organic Wave Divider (overlaps section seam to eliminate 1px mobile line) */}
      <div className="pointer-events-none absolute -bottom-[2px] left-0 right-0 z-20 leading-none">
        <svg
          viewBox="0 0 1440 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block w-full h-13.75 sm:h-21.25 lg:h-26.25"
          preserveAspectRatio="none"
        >
          <path
            d="M0,70 C240,105 420,25 650,25 C880,25 1020,95 1230,75 C1340,65 1400,50 1440,52 L1440,112 L0,112 Z"
            fill="#F7F4EB"
          />
        </svg>
        <div className="-mt-px h-[3px] w-full bg-[#F7F4EB]" />
      </div>
    </section>
  );
};

export default Hero;