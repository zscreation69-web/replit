import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Menu, X, Smartphone, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(() => !!localStorage.getItem("admin_token"));

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onLogin = () => setIsAdmin(true);
    const onLogout = () => setIsAdmin(false);
    window.addEventListener("itunes:admin-login", onLogin);
    window.addEventListener("itunes:admin-logout", onLogout);
    return () => {
      window.removeEventListener("itunes:admin-login", onLogin);
      window.removeEventListener("itunes:admin-logout", onLogout);
    };
  }, []);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Phones", href: "#phones" },
    { name: "Brands", href: "#brands" },
    { name: "Offers", href: "#offers" },
    { name: "Book Now", href: "#book-now" },
    { name: "Contact", href: "#contact" },
  ];

  function openAdmin() {
    window.dispatchEvent(new Event("itunes:toggle-admin"));
    setIsOpen(false);
  }

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "glass py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-8 h-8 text-primary" />
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-gradient leading-none">
                I-TUNES
              </span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                The Mobile Experts
              </span>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <ul className="flex items-center gap-6">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
              <li>
                <button
                  onClick={openAdmin}
                  className={`text-sm font-medium transition-colors flex items-center gap-1.5 ${isAdmin ? "text-primary" : "text-foreground/60 hover:text-primary"}`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  {isAdmin && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 ml-0.5" />
                  )}
                </button>
              </li>
            </ul>
            <Button
              className="rounded-full shadow-[0_0_15px_rgba(0,180,255,0.3)] hover:shadow-[0_0_25px_rgba(0,180,255,0.5)] transition-all"
              onClick={() => {
                document.getElementById("book-now")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Book Now
            </Button>
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="absolute top-full left-0 w-full glass border-t border-white/10 p-4 md:hidden flex flex-col gap-4 shadow-xl"
        >
          <ul className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  className="text-base font-medium text-foreground/80 hover:text-primary block px-2"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </a>
              </li>
            ))}
            <li>
              <button
                onClick={openAdmin}
                className="text-base font-medium text-primary flex items-center gap-2 px-2"
              >
                <Upload className="w-4 h-4" />
                Upload {isAdmin && <span className="text-xs text-green-400">(logged in)</span>}
              </button>
            </li>
          </ul>
        </motion.div>
      )}
    </nav>
  );
}
