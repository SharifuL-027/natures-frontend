import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const subscriptionFeatures = [
  {
    number: "01",
    title: "Daily Morning Delivery",
    subtitle: "Fresh raw cow milk before 7:30 AM",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&q=80",
  },
  {
    number: "02",
    title: "Monthly Cow Milk Plan",
    subtitle: "Save up to 10% on 30-day plans",
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=900&q=80",
  },
  {
    number: "03",
    title: "Pure, Natural, No Chemicals",
    subtitle: "100% preservative-free & hygienically sealed",
    image:
      "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=900&q=80",
  },
  {
    number: "04",
    title: "Pause or Skip Anytime",
    subtitle: "One-click calendar control when traveling",
    image:
      "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=80",
  },
];

const SubscriptionBanner = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = subscriptionFeatures[activeIndex];

  return (
    <section className="relative w-full overflow-hidden bg-[#F7F4EB] py-20 sm:py-28">
      {/* Subtle Ambient Brand Glows */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#48AD3E]/8 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#1F2A8C]/6 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
        {/* ================= TOP SPLIT HEADER ROW ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-10"
        >
          {/* Left: Eyebrow + Headline */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#48AD3E]/25 bg-white px-3.5 py-1 text-xs sm:text-sm font-bold text-[#48AD3E] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#48AD3E]" />
              <span>Milk Subscription</span>
            </div>

            <h2 className="mt-3.5 text-3xl sm:text-4xl lg:text-[42px] outfit-bold leading-[1.16] tracking-tight text-[#1F2A8C]">
              Pure Cow Milk on a{" "}
              <span className="text-[#48AD3E]">Monthly Subscription</span>
            </h2>
          </div>

          {/* Right: Supporting Paragraph */}
          <p className="text-sm md:text-[17px] leading-relaxed text-justify text-slate-600 dm-medium lg:col-span-6">
            Subscribe once and get 100% pure, farm-fresh cow milk delivered to
            your doorstep every morning. Choose your daily quantity, customize
            delivery days, and pause or skip anytime with zero hassle.
          </p>
        </motion.div>

        {/* ================= MAIN 2-COLUMN SHOWCASE ================= */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 sm:mt-14 grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8"
        >
          {/* Left Column: Fixed-Height Rounded Feature Image */}
          <div className="relative h-75 sm:h-95 lg:h-105 w-full overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_14px_38px_rgba(31,42,140,0.08)] lg:col-span-6">
            {subscriptionFeatures.map((item, idx) => (
              <img
                key={item.number}
                src={item.image}
                alt={item.title}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out ${
                  idx === activeIndex
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-105 pointer-events-none"
                }`}
              />
            ))}

            {/* Bottom Caption Overlay on Image */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-[#101854]/85 via-[#101854]/35 to-transparent p-5 sm:p-6">
              <span className="inline-block rounded-full bg-[#48AD3E] px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                Feature {activeItem.number}
              </span>
              <p className="mt-1.5 text-sm sm:text-base font-bold text-white">
                {activeItem.subtitle}
              </p>
            </div>
          </div>

          {/* Right Column: Stable 01 - 04 Interactive Numbered Rows */}
          <div className="flex flex-col gap-3.5 lg:col-span-6">
            {subscriptionFeatures.map((item, idx) => {
              const isActive = idx === activeIndex;

              return (
                <button
                  key={item.number}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`group flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 sm:px-6 sm:py-4.5 text-left transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "border-[#48AD3E] bg-[#48AD3E] text-white shadow-[0_12px_28px_rgba(72,173,62,0.25)]"
                      : "border-emerald-100/90 bg-white text-[#1F2A8C] shadow-[0_4px_16px_rgba(31,42,140,0.03)] hover:border-[#48AD3E]/45"
                  }`}
                >
                  <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                    {/* Large Number (01, 02, 03, 04) */}
                    <span
                      className={`text-2xl sm:text-3xl outfit-bold tracking-tight transition-colors ${
                        isActive
                          ? "text-white/50"
                          : "text-[#1F2A8C]/20 group-hover:text-[#48AD3E]/50"
                      }`}
                    >
                      {item.number}
                    </span>

                    {/* Title & Subtitle */}
                    <div className="min-w-0">
                      <h3
                        className={`text-base sm:text-lg outfit-bold leading-snug transition-colors ${
                          isActive ? "text-white" : "text-[#1F2A8C]"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`mt-0.5 truncate text-xs sm:text-[13px] dm-medium transition-colors ${
                          isActive ? "text-white/90" : "text-slate-500"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Right Circular Arrow Icon */}
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      isActive
                        ? "bg-[#1F2A8C] text-white"
                        : "bg-[#F7F4EB] text-[#1F2A8C] group-hover:bg-[#48AD3E] group-hover:text-white"
                    }`}
                  >
                    {isActive ? (
                      <ArrowRight className="h-4 w-4 stroke-[2.4]" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 stroke-[2.4]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ================= BOTTOM SUBSCRIPTION CTA BUTTON ================= */}
        <div className="mt-12 sm:mt-14 flex justify-center">
          <Link
            to="/subscribe"
            className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[#48AD3E] px-8 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#48AD3E]/25 transition-colors duration-300"
          >
            <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-72 w-72 rounded-full bg-[#1F2A8C] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
            <span className="relative z-10">Explore Monthly Subscription</span>
            <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SubscriptionBanner;