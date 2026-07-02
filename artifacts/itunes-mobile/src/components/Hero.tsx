import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

const slides = [
  {
    id: 1,
    brand: "Apple",
    model: "iPhone 16 Pro Max",
    price: "₹1,34,900",
    image: "../../attached_assets/hero-apple.png",
    tagline: "Titanium. So strong. So light. So Pro.",
  },
  {
    id: 2,
    brand: "Samsung",
    model: "Galaxy S24 Ultra",
    price: "₹1,19,999",
    image: "../../attached_assets/hero-samsung.png",
    tagline: "Galaxy AI is here",
  },
  {
    id: 3,
    brand: "OnePlus",
    model: "OnePlus 13",
    price: "₹64,999",
    image: "../../attached_assets/hero-oneplus.png",
    tagline: "Smooth Beyond Belief",
  },
];

export function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="home" className="relative h-[100dvh] w-full overflow-hidden bg-background flex items-center justify-center">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background z-0" />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 z-10 flex flex-col md:flex-row items-center justify-center container mx-auto px-4 md:px-6 pt-20"
        >
          <div className="flex-1 text-center md:text-left space-y-6 z-20 mt-10 md:mt-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="inline-block px-3 py-1 rounded-full glass border border-primary/30 text-primary text-xs font-bold tracking-widest uppercase mb-4"
            >
              {slides[currentSlide].brand}
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-5xl md:text-7xl font-bold tracking-tighter text-white"
            >
              {slides[currentSlide].model}
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-lg md:text-2xl text-muted-foreground"
            >
              {slides[currentSlide].tagline}
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="pt-4 flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start"
            >
              <div className="text-3xl font-bold text-gradient">{slides[currentSlide].price}</div>
              <Button
                size="lg"
                className="rounded-full px-8 text-base shadow-[0_0_20px_rgba(0,180,255,0.4)] hover:shadow-[0_0_30px_rgba(0,180,255,0.6)] transition-all ml-0 sm:ml-4"
                onClick={() => {
                  document.getElementById("book-now")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Book Now
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="flex-1 flex justify-center items-center mt-12 md:mt-0 relative"
          >
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full mix-blend-screen" />
            <img
              src={slides[currentSlide].image}
              alt={slides[currentSlide].model}
              className="w-auto h-[40vh] md:h-[60vh] object-contain drop-shadow-2xl z-20 relative"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Slide Indicators */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-3 z-30">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-primary w-8" : "bg-white/30 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
