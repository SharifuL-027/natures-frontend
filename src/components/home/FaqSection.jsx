import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  ArrowRight,
  CalendarSync,
  HelpCircle,
  Plus,
} from "lucide-react";

const CATEGORIES = ["All", "Milk & Quality", "Subscription", "Orders & Delivery"];

const faqItems = [
  {
    id: 1,
    category: "Milk & Quality",
    question: "Is Nature's Dairy cow milk 100% pure and preservative-free?",
    answer:
      "Yes. Our cow milk is collected fresh daily from healthy farm cows with zero added water, milk powder, or chemical preservatives. Every bottle is chilled immediately and hygienically sealed to keep its natural taste and nutrition intact.",
  },
  {
    id: 2,
    category: "Subscription",
    question: "How does the monthly milk subscription work?",
    answer:
      "Pick your milk pack size, daily quantity, delivery frequency (every day, alternate days, once a week, or custom weekdays), and delivery slot. You are billed at the start of each month based on your scheduled deliveries, and your plan activates as soon as the first invoice is paid.",
  },
  {
    id: 3,
    category: "Subscription",
    question: "Can I pause my subscription or skip a single delivery day?",
    answer:
      "Yes. From your account dashboard under Subscriptions, you can pause deliveries for a date range, skip individual upcoming days, or undo a skip anytime. Changes for tomorrow simply need to be saved before the 10:00 PM cutoff today.",
  },
  {
    id: 4,
    category: "Orders & Delivery",
    question: "What time will my fresh milk arrive?",
    answer:
      "Subscription deliveries are zone-based and arrive in your selected morning or evening slot window. Your available slot timings are shown automatically during checkout on the Subscribe page after you select your delivery address.",
  },
  {
    id: 5,
    category: "Orders & Delivery",
    question: "Do you deliver outside Dhaka, and how can I pay for normal orders?",
    answer:
      "Yes—one-time product orders are delivered across all districts in Bangladesh with Cash on Delivery (COD), so you pay when your order arrives. Delivery charges depend on your district (Dhaka vs. outside Dhaka) and show at checkout before you confirm.",
  },
  {
    id: 6,
    category: "Orders & Delivery",
    question: "Do I need an account to place an order?",
    answer:
      "No, you can check out as a guest and track your order later using your order number and phone number. For monthly milk subscriptions, pause/skip controls, and monthly invoices, you will need a free account so you can manage everything in one place.",
  },
  {
    id: 7,
    category: "Milk & Quality",
    question: "How should I store the milk after delivery?",
    answer:
      "Keep the bottle refrigerated immediately after receiving it and always keep the cap tightly sealed. Check the shelf life and storage note listed on each product page for best freshness.",
  },
  {
    id: 8,
    category: "Subscription",
    question: "Can I cancel my subscription whenever I want?",
    answer:
      "Yes. You can cancel directly from your account under Subscriptions with no lock-in contract. Upcoming deliveries stop right away and any unpaid invoices tied to that subscription are cancelled.",
  },
];

// Soft wave rise with a gentle crest before settling into place
const waveBlockVariants = {
  hidden: { opacity: 0, y: 40, x: -12 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [40, -7, 0],
    x: [-12, 2, 0],
    transition: {
      opacity: { duration: 0.48, delay, ease: "easeOut" },
      y: { duration: 0.82, delay, times: [0, 0.66, 1], ease: ["easeOut", "easeInOut"] },
      x: { duration: 0.82, delay, times: [0, 0.66, 1], ease: ["easeOut", "easeInOut"] },
    },
  }),
};

// Staggered wave ripple for category tabs container and labels
const tabBarVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: [32, -5, 0],
    transition: {
      opacity: { duration: 0.42, delay: 0.16, ease: "easeOut" },
      y: { duration: 0.72, delay: 0.16, times: [0, 0.66, 1], ease: ["easeOut", "easeInOut"] },
    },
  },
};

const tabLabelVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (idx = 0) => ({
    opacity: 1,
    y: [12, -3, 0],
    transition: {
      opacity: { duration: 0.35, delay: 0.24 + idx * 0.06, ease: "easeOut" },
      y: {
        duration: 0.52,
        delay: 0.24 + idx * 0.06,
        times: [0, 0.65, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

// Flowing one-by-one wave for each FAQ accordion block
const faqCardVariants = {
  hidden: { opacity: 0, y: 46, scale: 0.975 },
  visible: ({ index, baseDelay }) => {
    const delay = baseDelay + index * 0.095;
    return {
      opacity: 1,
      y: [46, -8, 0],
      scale: [0.975, 1.008, 1],
      transition: {
        opacity: { duration: 0.44, delay, ease: "easeOut" },
        y: { duration: 0.8, delay, times: [0, 0.65, 1], ease: ["easeOut", "easeInOut"] },
        scale: { duration: 0.8, delay, times: [0, 0.65, 1], ease: ["easeOut", "easeInOut"] },
      },
    };
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.16, ease: "easeIn" },
  },
};

const faqListVariants = {
  hidden: {},
  visible: {},
  exit: {
    opacity: 0,
    transition: { duration: 0.18, ease: "easeIn" },
  },
};

const FaqSection = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, {
    once: true,
    amount: 0.1,
    margin: "0px 0px -80px 0px",
  });

  const [activeCategory, setActiveCategory] = useState("All");
  const [hasSwitchedTab, setHasSwitchedTab] = useState(false);
  const [openId, setOpenId] = useState(faqItems[0].id);

  const visibleFaqs =
    activeCategory === "All"
      ? faqItems
      : faqItems.filter((item) => item.category === activeCategory);

  const handleCategoryChange = (category) => {
    if (category === activeCategory) return;
    setHasSwitchedTab(true);
    setActiveCategory(category);
    const nextItems =
      category === "All"
        ? faqItems
        : faqItems.filter((item) => item.category === category);
    setOpenId(nextItems[0]?.id ?? null);
  };

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-white py-20 sm:py-28"
    >
      {/* Subtle Ambient Brand Accents */}
      <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-[#F7F4EB] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#48AD3E]/6 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* ================= LEFT COLUMN: HEADER & SUPPORT CARD ================= */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <motion.div
              custom={0}
              variants={waveBlockVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#48AD3E]/25 bg-[#F7F4EB] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#48AD3E]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Common Questions</span>
            </motion.div>

            <motion.h2
              custom={0.12}
              variants={waveBlockVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              className="mt-4 text-3xl sm:text-4xl outfit-bold leading-[1.15] tracking-tight text-[#1F2A8C]"
            >
              Frequently Asked{" "}
              <span className="text-[#48AD3E]">Questions</span>
            </motion.h2>

            <motion.p
              custom={0.24}
              variants={waveBlockVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-slate-600 dm-medium"
            >
              Everything you need to know about our pure cow milk, flexible
              monthly plans, pause rules, and doorstep delivery.
            </motion.p>

            {/* Support CTA Box */}
            <motion.div
              custom={0.36}
              variants={waveBlockVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              className="mt-7 rounded-[10px] border border-[#48AD3E]/20 bg-[#F7F4EB] p-5"
            >
              <motion.p
                custom={0.48}
                variants={waveBlockVariants}
                className="text-base outfit-bold text-[#1F2A8C]"
              >
                Still have a question?
              </motion.p>
              <motion.p
                custom={0.56}
                variants={waveBlockVariants}
                className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dm-medium"
              >
                Reach out to our team for delivery zone checks, bulk orders, or
                subscription help.
              </motion.p>

              <motion.div
                custom={0.64}
                variants={waveBlockVariants}
                className="mt-4 flex flex-wrap items-center gap-2.5"
              >
                <Link
                  to="/contacts"
                  className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-[#48AD3E] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm shadow-[#48AD3E]/20 transition-colors"
                >
                  <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-48 w-48 rounded-full bg-[#1F2A8C] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
                  <span className="relative z-10">Contact us</span>
                  <ArrowRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/subscribe"
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#1F2A8C]/20 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1F2A8C] transition hover:border-[#48AD3E] hover:text-[#48AD3E]"
                >
                  <CalendarSync className="h-3.5 w-3.5" />
                  <span>Milk plan</span>
                </Link>
              </motion.div>
            </motion.div>
          </div>

          {/* ================= RIGHT COLUMN: FILTER TABS & ACCORDION ================= */}
          <div className="lg:col-span-8">
            {/* Category Filter Tabs with Sliding layoutId Background */}
            <motion.div
              variants={tabBarVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              role="tablist"
              aria-label="FAQ categories"
              className="mb-6 flex flex-wrap gap-2 rounded-[10px] border border-slate-200 bg-[#F7F4EB]/70 p-1.5"
            >
              {CATEGORIES.map((category, idx) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(category)}
                    className={`relative rounded-[10px] px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      isActive
                        ? "text-white"
                        : "text-[#1F2A8C] hover:text-[#48AD3E]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="faqActiveCategory"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-[10px] bg-[#48AD3E] shadow-sm shadow-[#48AD3E]/25"
                      />
                    )}
                    <motion.span
                      custom={idx}
                      variants={tabLabelVariants}
                      className="relative z-10 inline-block"
                    >
                      {category}
                    </motion.span>
                  </button>
                );
              })}
            </motion.div>

            {/* Accordion Stack (each card ripples in one by one) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                variants={faqListVariants}
                initial="hidden"
                animate={isInView ? "visible" : "hidden"}
                exit="exit"
                className="space-y-3"
              >
                {visibleFaqs.map((item, idx) => {
                  const isOpen = openId === item.id;
                  const number = String(idx + 1).padStart(2, "0");
                  const panelId = `faq-panel-${item.id}`;
                  const triggerId = `faq-trigger-${item.id}`;

                  return (
                    <motion.div
                      key={item.id}
                      custom={{
                        index: idx,
                        baseDelay: hasSwitchedTab ? 0 : 0.26,
                      }}
                      variants={faqCardVariants}
                      className={`overflow-hidden rounded-[10px] border transition-colors duration-300 ${
                        isOpen
                          ? "border-[#48AD3E]/50 bg-[#F7F4EB]/75 shadow-[0_10px_28px_rgba(31,42,140,0.05)]"
                          : "border-slate-200 bg-white hover:border-[#48AD3E]/40"
                      }`}
                    >
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <span
                            className={`text-lg sm:text-xl outfit-bold tabular-nums transition-colors ${
                              isOpen ? "text-[#48AD3E]" : "text-[#1F2A8C]/25"
                            }`}
                          >
                            {number}
                          </span>

                          <div className="min-w-0">
                            <span
                              className={`block text-[10px] font-bold uppercase tracking-wider transition-colors ${
                                isOpen ? "text-[#48AD3E]" : "text-slate-400"
                              }`}
                            >
                              {item.category}
                            </span>
                            <h3 className="mt-0.5 text-sm sm:text-base outfit-bold leading-snug text-[#1F2A8C]">
                              {item.question}
                            </h3>
                          </div>
                        </div>

                        <motion.span
                          animate={{ rotate: isOpen ? 45 : 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 26,
                          }}
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                            isOpen
                              ? "bg-[#1F2A8C] text-white"
                              : "bg-[#F7F4EB] text-[#1F2A8C]"
                          }`}
                        >
                          <Plus className="h-4 w-4 stroke-[2.5]" />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              height: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                              opacity: { duration: 0.22, ease: "easeOut" },
                            }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-[#48AD3E]/15 px-5 pb-5 pt-4 sm:pl-[4.75rem] sm:pr-6">
                              <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.28, delay: 0.08, ease: "easeOut" }}
                                className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dm-medium"
                              >
                                {item.answer}
                              </motion.p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;