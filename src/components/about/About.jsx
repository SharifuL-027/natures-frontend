import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import {
  Check,
  Play,
  X,
  Leaf,
  Milk,
  ShieldCheck,
  PackageCheck,
  ChevronRight,
} from "lucide-react";

// 👉 আপনি চাইলে নিচের ছবিগুলোর জায়গায় আপনার নিজের ফার্ম ও গরুর ছবি বসাতে পারেন:
const heroBannerImg =
  "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1920&q=80";
const farmStoryImg =
  "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=1000&q=80";
const parallaxCowsImg =
  "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1920&q=80";

const farmHighlights = [
  "100% pure, unprocessed raw cow milk collected fresh every morning",
  "Pasture-raised healthy cows fed with natural organic fodder",
  "Hygienic glass-bottle packaging delivered straight to your doorstep",
];

const featurePillars = [
  {
    id: 1,
    Icon: Leaf,
    title: "100% Organic Farm",
    description:
      "Hormone-free, antibiotic-free dairy nurtured with natural green grass and clean water.",
  },
  {
    id: 2,
    Icon: Milk,
    title: "High Quality Cow Milk",
    description:
      "Every batch is quality-checked for natural richness, purity, and zero adulteration.",
  },
  {
    id: 3,
    Icon: ShieldCheck,
    title: "Flexible Subscriptions",
    description:
      "Daily, alternate-day, or custom morning delivery plans with one-click pause control.",
  },
  {
    id: 4,
    Icon: PackageCheck,
    title: "Perfect Packaging",
    description:
      "Chilled immediately after milking and sealed in eco-friendly food-grade bottles.",
  },
];

// শুধুমাত্র Cow Milk ও Farm কেন্দ্রিক ৩টি স্ট্যাট কার্ড
const farmStats = [
  {
    id: 1,
    number: "87+",
    label: "Healthy Cows",
    description:
      "Pasture-raised local and crossbred dairy cows cared for by experienced veterinarians.",
    image:
      "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    number: "100%",
    label: "Pure Cow Milk",
    description:
      "Zero water added, zero preservatives—straight from morning milking to your home.",
    image:
      "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    number: "4K+",
    label: "Litres per week",
    description:
      "Fresh morning milk delivered on time to hundreds of happy families across the city.",
    image:
      "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
  },
];

const galleryPhotos = [
  {
    id: 1,
    title: "Morning Glass Bottles",
    src: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    title: "Fresh Farm Milk",
    src: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    title: "Healthy Nutrition for Kids",
    src: "https://images.unsplash.com/photo-1600788907416-456578634209?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    title: "Our Pasture Cattle",
    src: "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80",
  },
];

const About = () => {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);

  // মাঝখানের গরুর সেকশনের জন্য Smooth Scroll Parallax Hook
  const parallaxRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: parallaxRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["-18%", "18%"]);

  return (
    <div className="w-full bg-white overflow-hidden">
      {/* ================= 1. TOP PAGE BANNER WITH BOTTOM WAVE ================= */}
      <section className="relative w-full h-[300px] sm:h-[360px] lg:h-[400px] flex items-center justify-center overflow-hidden bg-[#1F2A8C]">
        <motion.img
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          src={heroBannerImg}
          alt="About Nature's Dairy"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#101854]/65" />

        {/* Center Title & Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 text-center px-4 pb-8"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] outfit-bold text-white tracking-tight">
            About us
          </h1>
          <div className="mt-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/90">
            <Link to="/" className="hover:text-[#68D35E] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#68D35E]" />
            <span className="text-[#68D35E]">About us</span>
          </div>
        </motion.div>

        {/* Bottom Organic Wave Divider */}
        <div className="absolute bottom-[-1px] left-0 w-full overflow-hidden leading-none z-20 pointer-events-none">
          <svg
            viewBox="0 0 1440 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-[50px] sm:h-[75px] lg:h-[95px]"
            preserveAspectRatio="none"
          >
            <path
              d="M0,65 C260,95 460,20 720,28 C980,36 1180,88 1440,52 L1440,100 L0,100 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* ================= 2. FARM STORY + 4 FEATURE PILLARS ================= */}
      <section className="w-full py-16 sm:py-24 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* Top 2-Column Story Row */}
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
            {/* Left Text */}
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-left"
            >
              <span className="text-xs sm:text-sm font-bold tracking-wider uppercase text-[#48AD3E]">
                About company
              </span>

              <h2 className="mt-2 text-3xl sm:text-4xl lg:text-[42px] outfit-bold text-[#1F2A8C] leading-[1.18] tracking-tight">
                Our Farm Produces the Best
                <br />
                Pure Cow Milk
              </h2>

              <p className="mt-4 text-sm sm:text-[15px] text-slate-600 dm-medium leading-relaxed">
                At Nature&apos;s Dairy, we focus exclusively on producing 100%
                pure, unadulterated cow milk. From ethical cattle care to
                chilled morning doorstep delivery, every step is designed to
                protect natural nutrition and freshness.
              </p>

              {/* Checkmark Bullet List */}
              <ul className="mt-6 space-y-3">
                {farmHighlights.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-[#1F2A8C]"
                  >
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-[#48AD3E]/15 text-[#48AD3E] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Right Rounded Farm Image */}
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-[0_18px_45px_rgba(31,42,140,0.1)] border border-[#48AD3E]/15 group">
                <img
                  src={farmStoryImg}
                  alt="Fresh cow milk bottles at farm"
                  className="w-full h-[300px] sm:h-[370px] object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
            </motion.div>
          </div>

          {/* Bottom 4 Circular Icon Columns */}
          <div className="max-w-6xl mx-auto mt-16 sm:mt-20 pt-12 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featurePillars.map((item, idx) => {
              const { Icon } = item;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -5 }}
                  className="text-left group"
                >
                  <div className="w-14 h-14 rounded-full bg-[#48AD3E] text-white flex items-center justify-center shadow-md shadow-[#48AD3E]/25 group-hover:bg-[#1F2A8C] transition-colors duration-300">
                    <Icon className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h3 className="mt-4 text-base sm:text-[17px] outfit-bold text-[#1F2A8C] group-hover:text-[#48AD3E] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-slate-500 dm-medium leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 3. PARALLAX COW SECTION (গরুর প্যারালাক্স সেকশন) ================= */}
      <section
        ref={parallaxRef}
        className="relative w-full h-[400px] sm:h-[470px] lg:h-[520px] flex items-center justify-center overflow-hidden bg-[#101854]"
      >
        {/* Parallax Moving Cow Background Image */}
        <motion.div
          style={{ y: parallaxY }}
          className="absolute -inset-y-24 inset-x-0 w-full h-[140%] pointer-events-none"
        >
          <img
            src={parallaxCowsImg}
            alt="Nature's Dairy Pasture Cows"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101854]/60 via-black/45 to-[#101854]/65" />
        </motion.div>

        {/* Center Text & Pulse Play Button */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-2xl mx-auto px-4 text-center"
        >
          <span className="inline-block px-4 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[#68D35E] text-xs font-bold tracking-wider uppercase mb-3">
            Ethical Dairy Farming
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-[46px] outfit-bold text-white leading-[1.18] tracking-tight drop-shadow-sm">
            Work Everyday to Produce Delicious
            <br />
            and Fresh Cow Milk
          </h2>

          {/* Animated Play / Farm Tour Trigger Button */}
          <div className="mt-7 flex justify-center">
            <motion.button
              type="button"
              onClick={() => setIsStoryModalOpen(true)}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Watch our farm process"
              className="relative w-16 h-16 rounded-full bg-white text-[#1F2A8C] hover:bg-[#48AD3E] hover:text-white flex items-center justify-center shadow-xl transition-colors duration-300 cursor-pointer"
            >
              {/* Soft Ripple Ring */}
              <span className="absolute inset-0 rounded-full bg-white/40 animate-ping pointer-events-none" />
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* ================= 4. FARM STATS + PHOTO GALLERY ================= */}
      <section className="relative w-full py-20 sm:py-28 bg-gradient-to-b from-white via-[#F7F4EB]/55 to-[#F7F4EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* 3-Column Visual Stats Row (ছবির মতো ওপরে ছবি ও নিচে বড় সংখ্যা) */}
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 text-center">
            {farmStats.map((stat, idx) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6 }}
                className="flex flex-col items-center group"
              >
                {/* Top Cutout/Framed Photo */}
                <div className="w-52 h-44 sm:w-56 sm:h-48 rounded-2xl overflow-hidden bg-white p-2 shadow-[0_10px_28px_rgba(31,42,140,0.06)] border border-[#48AD3E]/15">
                  <img
                    src={stat.image}
                    alt={stat.label}
                    className="w-full h-full object-cover rounded-xl group-hover:scale-108 transition-transform duration-500"
                  />
                </div>

                {/* Large Number */}
                <div className="mt-6 text-4xl sm:text-5xl lg:text-[54px] outfit-bold text-[#48AD3E] leading-none tracking-tight">
                  {stat.number}
                </div>

                {/* Subtitle & Description */}
                <h3 className="mt-2.5 text-lg sm:text-xl outfit-bold text-[#1F2A8C]">
                  {stat.label}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 dm-medium leading-relaxed max-w-xs">
                  {stat.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Watch Our Photos Gallery Block */}
          <div className="max-w-6xl mx-auto mt-24 sm:mt-28 text-center">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="text-xs sm:text-sm font-bold tracking-wider uppercase text-[#48AD3E]">
                Gallery
              </span>
              <h2 className="mt-1.5 text-3xl sm:text-4xl lg:text-[42px] outfit-bold text-[#1F2A8C] tracking-tight">
                Watch Our Photos
              </h2>
            </motion.div>

            {/* 4 Rounded Square Photos */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {galleryPhotos.map((photo, idx) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  initial={{ opacity: 0, scale: 0.94, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -6 }}
                  className="group relative aspect-square rounded-2xl overflow-hidden shadow-md border-4 border-white cursor-pointer"
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A8C]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <span className="text-white text-sm font-bold">
                      {photo.title}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Bottom Center Signature Button */}
            <div className="mt-12 flex justify-center">
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
              >
                <Link
                  to="/subscriptions"
                  className="group relative inline-flex items-center justify-center overflow-hidden min-w-[210px] px-8 py-4 rounded-full bg-[#48AD3E] text-white text-sm font-bold shadow-lg shadow-[#48AD3E]/25 transition-colors duration-300"
                >
                  <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#1F2A8C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
                  <span className="relative z-10">Start Milk Subscription</span>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= IMAGE LIGHTBOX MODAL ================= */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <button
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close photo"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-[#1F2A8C] text-white flex items-center justify-center hover:bg-[#48AD3E] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                className="w-full max-h-[75vh] object-cover"
              />
              <div className="p-4 text-center font-bold text-[#1F2A8C]">
                {selectedPhoto.title}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= FARM PROCESS MODAL (Play Button Click) ================= */}
      <AnimatePresence>
        {isStoryModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsStoryModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-xl w-full bg-white rounded-3xl p-7 sm:p-9 shadow-2xl text-left"
            >
              <button
                onClick={() => setIsStoryModalOpen(false)}
                aria-label="Close modal"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 text-[#1F2A8C] flex items-center justify-center hover:bg-[#48AD3E] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="text-xs font-bold uppercase tracking-wider text-[#48AD3E]">
                From Farm To Doorstep
              </span>
              <h3 className="mt-1.5 text-2xl outfit-bold text-[#1F2A8C]">
                How We Ensure 100% Pure Cow Milk
              </h3>
              <div className="mt-4 space-y-3 text-sm text-slate-600 leading-relaxed">
                <p>
                  <strong className="text-[#1F2A8C]">1. 4:30 AM Milking:</strong>{" "}
                  Our healthy pasture-raised cows are milked hygienically every
                  dawn without any artificial hormones.
                </p>
                <p>
                  <strong className="text-[#1F2A8C]">2. Instant Chilling:</strong>{" "}
                  The raw milk is immediately chilled to 4°C to preserve natural
                  nutrients and freshness without boiling or preservatives.
                </p>
                <p>
                  <strong className="text-[#1F2A8C]">3. Before 7:30 AM Delivery:</strong>{" "}
                  Sealed in sanitized bottles and delivered straight to your
                  doorstep every morning.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default About;