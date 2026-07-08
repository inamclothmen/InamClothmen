import { motion } from "framer-motion";
import { Star, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

const courses = [
  {
    id: 1,
    title: "Advanced Web Development",
    category: "Development",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
    rating: 4.8,
    reviews: 120,
    price: "$499",
  },
  {
    id: 2,
    title: "UI/UX Design Masterclass",
    category: "Design",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900",
    rating: 4.9,
    reviews: 95,
    price: "$399",
  },
  {
    id: 3,
    title: "Business Strategy",
    category: "Business",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900",
    rating: 4.7,
    reviews: 102,
    price: "$599",
  },
  {
    id: 4,
    title: "Social Media Marketing",
    category: "Marketing",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900",
    rating: 4.8,
    reviews: 88,
    price: "$449",
  },
];
export default function Popular() {
  return (
    <section className="overflow-hidden bg-[#eef4ff] py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[280px_1fr]">
          {/* LEFT SIDE */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-sm font-semibold uppercase tracking-[3px] text-[#2563eb]">
              Trending Courses
            </span>

            <h2 className="mt-5 text-[42px] font-bold leading-tight text-slate-900">
              Most
              <br />
              <span className="relative text-[#2563eb]">
                Popular
                <svg
                  className="absolute -bottom-3 left-0 w-full"
                  viewBox="0 0 100 10"
                  fill="none"
                >
                  <path
                    d="M2 5C30 10 70 10 98 5"
                    stroke="#F4B459"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              Courses
            </h2>

            <p className="mt-6 text-slate-500">
              Learn from top instructors and upgrade your skills with
              industry-leading courses.
            </p>
          </motion.div>

          {/* RIGHT SIDE */}
          <div className="overflow-hidden">
            <div
              className="
            flex
            gap-6
            overflow-x-auto
            overflow-y-hidden
            pb-4
            scroll-smooth
            snap-x
            snap-mandatory
            scrollbar-hide
          "
            >
              {courses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                  }}
                  viewport={{ once: true }}
                  whileHover={{
                    y: -12,
                    scale: 1.02,
                  }}
                  className="
                group
                min-w-[290px]
                md:min-w-[320px]
                snap-start
                rounded-[28px]
                bg-white
                border
                border-white/70
                shadow-[0_15px_50px_rgba(37,99,235,0.08)]
                transition-all
              "
                >
                  <div className="relative p-3">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="
                    h-[220px]
                    w-full
                    rounded-[22px]
                    object-cover
                  "
                    />

                    <span
                      className="
                    absolute
                    left-6
                    top-6
                    rounded-xl
                    bg-white/90
                    px-3
                    py-1
                    text-xs
                    font-semibold
                    text-[#2563eb]
                    backdrop-blur-md
                  "
                    >
                      {course.category}
                    </span>
                  </div>

                  <div className="px-5 pb-5">
                    <h3 className="line-clamp-2 text-lg font-semibold text-slate-800">
                      {course.title}
                    </h3>

                    <div className="mt-4 flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={15}
                          fill="#F4B459"
                          className="text-[#F4B459]"
                        />
                      ))}

                      <span className="ml-2 text-sm text-slate-500">
                        ({course.reviews})
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <h4 className="text-2xl font-bold text-slate-900">
                        {course.price}
                      </h4>

                      <button
                        className="
                      flex
                      h-11
                      w-11
                      items-center
                      justify-center
                      rounded-xl
                      bg-[#2563eb]
                      text-white
                      transition-all
                      duration-300
                      group-hover:scale-110
                    "
                      >
                        <ArrowUpRight size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM CONTROLS */}
        <div className="mt-12 flex items-center justify-center gap-3">
          <div className="h-2 w-2 rounded-full bg-[#2563eb]" />
          <div className="h-2 w-2 rounded-full bg-slate-300" />
          <div className="h-2 w-2 rounded-full bg-slate-300" />
          <div className="h-2 w-2 rounded-full bg-slate-300" />

          <div className="ml-8 flex gap-2">
            <button className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-md">
              <ChevronLeft size={18} />
            </button>

            <button className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563eb] text-white shadow-md">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
