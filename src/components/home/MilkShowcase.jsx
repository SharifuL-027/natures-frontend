import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";

// 👉 আপনার দুধের বোতলের ব্যাকগ্রাউন্ড-রিমুভ করা PNG ছবিটি এখানে বসান:
// import bottlePng from "../../assets/milk-bottle.png";
const milkBottleImage = ""; // যেমন: bottlePng অথবা "https://your-cloudinary-url.png"

// বামপাশের ইন্টারঅ্যাক্টিভ মিল্ক ফ্যাট / পুষ্টিগুণ অপশন
const fatOptions = [
  {
    percent: "0.5%",
    label: "Skimmed Light",
    note: "Ultra-low fat morning milk, ideal for fitness & light daily diet.",
  },
  {
    percent: "1.5%",
    label: "Toned Fresh",
    note: "Balanced protein and calcium with light creaminess for everyday tea & cereal.",
  },
  {
    percent: "2.5%",
    label: "Semi-Creamy",
    note: "Smooth natural taste with essential vitamins A & D from pasture-fed cows.",
  },
  {
    percent: "3.5%",
    label: "Whole Farm Milk",
    note: "Pure, unprocessed whole cow milk straight from our morning milking.",
  },
  {
    percent: "6%",
    label: "Full Cream Gold",
    note: "Rich, thick natural cream layer—best for kids, homemade dahi & sweets.",
  },
];

// ডানপাশের ৩টি কাস্টম লাইন-আর্ট আইকন
const OrganicGrassIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8">
    <path
      d="M8 29H32"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M20 29C20 21 20 14 20 10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M16 29C15 22 12 16 9 13"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M24 29C25 22 28 16 31 13"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M13 29C11 24 8 21 6 19"
      stroke="#1F2A8C"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M27 29C29 24 32 21 34 19"
      stroke="#1F2A8C"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const BabyBottleIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8">
    {/* Feeder Bottle */}
    <rect
      x="10"
      y="15"
      width="11"
      height="18"
      rx="2.5"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M12 12H19V15H12V12Z"
      stroke="#1F2A8C"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M14 12V9.5C14 8.7 14.7 8 15.5 8C16.3 8 17 8.7 17 9.5V12"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M10 21H14M10 26H14"
      stroke="#1F2A8C"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Baby Milk Cup */}
    <path
      d="M24 21H31L30 33H25L24 21Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M24.5 25H30.5" stroke="#1F2A8C" strokeWidth="1.8" />
  </svg>
);

const CowBadgeIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8">
    {/* Horns */}
    <path
      d="M13 13C10 12 9 9 11 7"
      stroke="#1F2A8C"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M27 13C30 12 31 9 29 7"
      stroke="#1F2A8C"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Ears */}
    <path
      d="M12 15L8 14L10 18"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M28 15L32 14L30 18"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Cow Head */}
    <path
      d="M13 13H27L28 24C28 28.5 24.5 32 20 32C15.5 32 12 28.5 12 24L13 13Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Eyes & Muzzle */}
    <circle cx="16.5" cy="19" r="1.2" fill="#1F2A8C" />
    <circle cx="23.5" cy="19" r="1.2" fill="#1F2A8C" />
    <ellipse
      cx="20"
      cy="26.5"
      rx="5"
      ry="3.2"
      stroke="#1F2A8C"
      strokeWidth="1.8"
    />
  </svg>
);

const rightHighlights = [
  {
    id: 1,
    Icon: OrganicGrassIcon,
    titleLine1: "100% Organic",
    titleLine2: "Products",
    description:
      "Pasture-raised healthy cows fed with natural green grass and chemical-free organic fodder.",
  },
  {
    id: 2,
    Icon: BabyBottleIcon,
    titleLine1: "Recommended",
    titleLine2: "for babies",
    description:
      "Safe, pure, and easily digestible raw cow milk tested daily for zero adulteration.",
  },
  {
    id: 3,
    Icon: CowBadgeIcon,
    titleLine1: "High Quality",
    titleLine2: "Raw Milk",
    description:
      "Chilled immediately after morning milking to lock in natural nutrients and farm-fresh taste.",
  },
];

const MilkShowcase = () => {
  const [selectedFat, setSelectedFat] = useState(fatOptions[3]); // Default 3.5% Whole Farm Milk

  return (
    <section className="relative w-full py-24 sm:py-32 bg-[#F7F4EB] overflow-hidden">
      {/* Navbar-এর মতোই max-w-[1440px] এবং px-4 sm:px-6 lg:px-10 দেওয়া হয়েছে */}
      <div className="relative z-10 max-w-360 mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10">
          {/* ================= LEFT COLUMN (4 Columns) ================= */}
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 text-left"
          >
            {/* Two-tone Heading */}
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] outfit-bold text-[#1F2A8C] leading-[1.16] tracking-tight">
              Our products{" "}
              <span className="text-[#48AD3E]">are based</span>
              <br />
              on high quality milk
            </h2>

            <p className="mt-5 text-sm sm:text-[15px] text-slate-600 dm-medium leading-relaxed max-w-md">
              Every bottle of Nature&apos;s Dairy cow milk is collected fresh at
              dawn, hygienically sealed in food-grade glass bottles, and
              delivered pure to your home.
            </p>

            {/* 5 Circular Fat Content Badges (0.5%, 1.5%, 2.5%, 3.5%, 6%) */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {fatOptions.map((item) => {
                const isActive = selectedFat.percent === item.percent;
                return (
                  <button
                    key={item.percent}
                    type="button"
                    onClick={() => setSelectedFat(item)}
                    className={`w-12 h-12 rounded-full text-xs sm:text-[13px] font-extrabold flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-[#48AD3E] text-white shadow-md scale-105"
                        : "bg-white text-[#1F2A8C] hover:bg-[#48AD3E]/15 shadow-2xs"
                    }`}
                  >
                    {item.percent}
                  </button>
                );
              })}
            </div>

            {/* Dynamic Note for Selected Percentage */}
            <div className="mt-4 min-h-11.5 max-w-md">
              <p className="text-xs sm:text-sm font-bold text-[#1F2A8C]">
                {selectedFat.label} ({selectedFat.percent} Natural Fat)
              </p>
              <p className="text-xs sm:text-[13px] text-slate-500 mt-1 leading-relaxed">
                {selectedFat.note}
              </p>
            </div>

            {/* Environmentally Friendly Sub-block */}
            <div className="mt-8 pt-6 border-t border-[#1F2A8C]/10 max-w-md">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#48AD3E]/15 flex items-center justify-center text-[#48AD3E]">
                  <Leaf className="w-4 h-4 fill-[#48AD3E]" />
                </span>
                <h3 className="text-lg sm:text-xl outfit-bold text-[#1F2A8C]">
                  Environmentally{" "}
                  <span className="text-[#48AD3E]">friendly</span>
                </h3>
              </div>

              <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dm-medium leading-relaxed">
                We use reusable, eco-friendly glass bottles and sustainable
                farming practices to keep both your family and nature healthy.
              </p>
            </div>

            {/* Signature Bottom-Center Circle Fill Button */}
            <div className="mt-8">
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                className="inline-block"
              >
                <Link
                  to="/about"
                  className="group relative inline-flex items-center justify-center overflow-hidden min-w-42.5 px-8 py-3.5 rounded-full bg-[#48AD3E] text-white text-sm font-bold shadow-md shadow-[#48AD3E]/25 transition-colors duration-300"
                >
                  <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#1F2A8C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
                  <span className="relative z-10">Read more</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* ================= CENTER COLUMN: MILK BOTTLE PNG + LEAVES (4 Columns) ================= */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 relative flex items-center justify-center py-8"
          >
            {/* Soft Radial Glow behind the bottle */}
            <div className="absolute w-72 h-72 sm:w-84 sm:h-84 rounded-full bg-white/85 blur-2xl pointer-events-none" />

            {/* Decorative Botanical Leaves behind Left & Right of Bottle */}
            <motion.svg
              animate={{ rotate: [-2, 2, -2] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              viewBox="0 0 120 220"
              fill="none"
              className="absolute left-2 sm:left-6 lg:left-2 top-8 w-28 sm:w-32 h-auto text-[#48AD3E] opacity-85 pointer-events-none"
            >
              <path
                d="M95 200C75 140 65 80 55 20"
                stroke="#3a8f31"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M68 65C45 55 28 35 32 18C48 22 64 42 68 65Z"
                fill="#48AD3E"
              />
              <path
                d="M75 105C48 98 25 82 26 62C46 64 66 82 75 105Z"
                fill="#56bd4b"
              />
              <path
                d="M84 148C56 144 35 130 34 112C53 112 72 128 84 148Z"
                fill="#3d9634"
              />
            </motion.svg>

            <motion.svg
              animate={{ rotate: [2, -2, 2] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
              viewBox="0 0 120 220"
              fill="none"
              className="absolute right-2 sm:right-6 lg:right-2 bottom-8 w-28 sm:w-32 h-auto text-[#48AD3E] opacity-85 pointer-events-none"
            >
              <path
                d="M25 200C45 145 55 95 65 40"
                stroke="#3a8f31"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M54 85C76 74 94 55 90 38C74 42 58 62 54 85Z"
                fill="#56bd4b"
              />
              <path
                d="M45 128C72 120 94 104 93 85C73 87 54 105 45 128Z"
                fill="#48AD3E"
              />
              <path
                d="M36 168C64 164 85 150 86 132C67 132 48 148 36 168Z"
                fill="#3d9634"
              />
            </motion.svg>

            {/* Your Milk Bottle PNG Slot (Scaled up for 1440px layout) */}
            {milkBottleImage ? (
              <motion.img
                whileHover={{ y: -8, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                src={milkBottleImage}
                alt="Nature's Dairy Pure Cow Milk Bottle"
                className="relative z-10 w-60 sm:w-68 lg:w-76 h-auto object-contain drop-shadow-[0_22px_28px_rgba(31,42,140,0.18)]"
              />
            ) : (
              <div className="relative z-10 w-60 sm:w-68 lg:w-72 h-102.5 rounded-3xl border-2 border-dashed border-[#48AD3E]/50 bg-white/85 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center shadow-lg">
                <span className="px-3.5 py-1 rounded-full bg-[#48AD3E]/15 text-[#48AD3E] text-xs font-bold">
                  Milk Bottle PNG
                </span>
                <p className="mt-3 text-base font-bold text-[#1F2A8C]">
                  আপনার দুধের বোতলের PNG ছবিটি এখানে বসবে
                </p>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  <code>MilkShowcase.jsx</code>-এর ওপরে{" "}
                  <code>milkBottleImage</code> ভ্যারিয়েবলে আপনার ছবির লিংক বা
                  ইম্পোর্ট দিয়ে দিন।
                </p>
              </div>
            )}
          </motion.div>

          {/* ================= RIGHT COLUMN: 3 FEATURE ITEMS (4 Columns) ================= */}
          <div className="lg:col-span-4 space-y-10 lg:pl-6">
            {rightHighlights.map((item, idx) => {
              const { Icon } = item;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 35 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ x: 4 }}
                  className="flex items-start gap-5 group"
                >
                  {/* Circular White Icon Badge */}
                  <div className="w-16 h-16 rounded-full bg-white shadow-[0_6px_22px_rgba(31,42,140,0.06)] border border-[#48AD3E]/15 flex items-center justify-center text-[#48AD3E] shrink-0 group-hover:bg-[#48AD3E]/10 group-hover:scale-105 transition-all duration-300">
                    <Icon />
                  </div>

                  {/* Text Content */}
                  <div className="text-left">
                    <h3 className="text-lg sm:text-[19px] outfit-bold text-[#1F2A8C] leading-snug group-hover:text-[#48AD3E] transition-colors">
                      {item.titleLine1}
                      <br />
                      {item.titleLine2}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-500 dm-medium leading-relaxed max-w-xs">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MilkShowcase;