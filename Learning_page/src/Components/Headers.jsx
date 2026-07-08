import { useEffect, useState } from "react";
import { Menu, X, Lock } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Course", href: "/course" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      {/* Header */}
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.08)] py-4"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <a href="/" className="shrink-0">
              <img
                src="/src/assets/images/SociallyConnect.webp"
                alt="Socially Connect"
                className="h-14 lg:h-16 w-auto object-contain"
              />
            </a>

            {/* Desktop Menu */}
            <nav className="hidden lg:flex items-center gap-12">
              {navLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className={`
                    relative
                    text-[17px]
                    font-medium
                    transition-all
                    duration-300
                    ${
                      item.name === "Home"
                        ? "text-blue-600"
                        : "text-slate-600 hover:text-blue-600"
                    }
                    after:absolute
                    after:left-0
                    after:-bottom-2
                    after:h-[2px]
                    after:w-0
                    after:bg-blue-600
                    after:transition-all
                    after:duration-300
                    hover:after:w-full
                  `}
                >
                  {item.name}
                </a>
              ))}
            </nav>

            {/* Right Side */}
            <div className="hidden lg:flex items-center gap-7">
              <button className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-all duration-300 font-medium">
                <Lock size={18} />
                <span className="text-[17px]">Login</span>
              </button>

              <button
                className="
                  relative
                  overflow-hidden
                 h-8
                w-35
                rounded-2xl
                cursor-pointer
                font-semibold
                text-white
                bg-gradient-to-r
                from-blue-600
                to-cyan-500
                shadow-lg
                shadow-blue-500/20
                  font-semibold
                  text-white
                  bg-gradient-to-r
                  from-blue-600
                  to-cyan-500
                  shadow-lg
                  shadow-blue-500/20
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-xl
                  hover:shadow-blue-500/40
                "
              >
                Sign up for Free
              </button>
            </div>

            {/* Mobile Button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden text-slate-700"
            >
              <Menu size={30} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-[999] transition-all duration-300 ${
          mobileOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        <div
          className={`absolute right-0 top-0 h-full w-[300px] bg-white transition-transform duration-300 ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b px-5 py-4">
            <img
              src="/src/assets/images/SociallyConnect.webp"
              alt="Socially Connect"
              className="h-12 w-auto"
            />

            <button
              onClick={() => setMobileOpen(false)}
              className="text-slate-700"
            >
              <X size={28} />
            </button>
          </div>

          <nav className="flex flex-col p-5">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="
                  py-4
                  border-b
                  text-slate-700
                  font-medium
                  hover:text-blue-600
                  transition
                "
                onClick={() => setMobileOpen(false)}
              >
                {item.name}
              </a>
            ))}

            <button className="mt-8 flex items-center justify-center gap-2 border border-slate-200 py-3 rounded-xl font-medium hover:bg-slate-50 transition">
              <Lock size={17} />
              Login
            </button>

            <button
              className="
               relative
                  overflow-hidden
                 h-8
                w-35
                rounded-2xl
                cursor-pointer
                font-semibold
                text-white
                bg-gradient-to-r
                from-blue-600
                to-cyan-500
                shadow-lg
                shadow-blue-500/20
                  font-semibold
                  text-white
                  bg-gradient-to-r
                  from-blue-600
                  to-cyan-500
                  shadow-lg
                  shadow-blue-500/20
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-xl
                  hover:shadow-blue-500/40
              "
            >
              Sign up for Free
            </button>
          </nav>
        </div>
      </div>
    </>
  );
}
