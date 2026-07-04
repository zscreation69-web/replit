import { useState, useEffect } from "react";
import { SiApple, SiSamsung, SiOneplus, SiXiaomi, SiGoogle, SiMotorola } from "react-icons/si";
import { Smartphone, CheckCircle, ShieldCheck, HeadphonesIcon, CreditCard, Award, MapPin, Phone, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Products } from "@/components/Products";
import { BookingForm } from "@/components/BookingForm";
import { AdminPanel } from "@/components/AdminPanel";

function Splash() {
  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="flex flex-col items-center"
      >
        <Smartphone className="w-16 h-16 text-primary mb-6 animate-pulse" />
        <h1 className="text-5xl font-bold tracking-tight text-gradient mb-2">I-TUNES</h1>
        <p className="text-sm tracking-[0.3em] uppercase text-muted-foreground">The Mobile Experts</p>
      </motion.div>
    </motion.div>
  );
}

function BrandsBar() {
  const brands = [
    { icon: SiApple, name: "Apple" },
    { icon: SiSamsung, name: "Samsung" },
    { icon: SiOneplus, name: "OnePlus" },
    { icon: SiXiaomi, name: "Xiaomi" },
    { icon: SiGoogle, name: "Google" },
    { icon: SiMotorola, name: "Motorola" },
    { icon: Smartphone, name: "Vivo" },
    { icon: Smartphone, name: "Oppo" },
    { icon: Smartphone, name: "Nothing" },
  ];

  return (
    <div id="brands" className="py-6 sm:py-8 bg-card/30 border-y border-white/5 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex gap-6 sm:gap-12 overflow-x-auto no-scrollbar items-center opacity-70 mask-edges pb-4">
          {brands.map((Brand, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 sm:gap-2 min-w-[60px] sm:min-w-[80px] hover:opacity-100 hover:text-primary cursor-pointer transition-all">
              <Brand.icon className="w-6 sm:w-8 h-6 sm:h-8" />
              <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider">{Brand.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OffersSection() {
  return (
    <section id="offers" className="py-12 sm:py-16 md:py-20 relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4">Exclusive Store Offers</h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">Walk in and walk out with the best deals on premium smartphones.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/3] sm:aspect-[16/9] md:aspect-auto md:h-[400px] group cursor-pointer border border-white/10">
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
            <img src="/images/offer-tradein.png" alt="Trade-in Offer" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-60" />
            <div className="absolute inset-0 z-20 flex flex-col justify-center p-5 sm:p-8 md:p-12">
              <Badge className="w-fit mb-2 sm:mb-4 bg-primary/20 text-primary border-none text-[10px] sm:text-xs">Exchange Bonus</Badge>
              <h3 className="text-xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-4">Up to ₹10,000<br/>Extra Off</h3>
              <p className="text-sm sm:text-base text-white/70 mb-4 sm:mb-8 max-w-xs">Trade in your old smartphone and get incredible value towards your upgrade.</p>
              <Button size="sm" variant="outline" className="w-fit border-primary text-primary hover:bg-primary hover:text-white text-xs sm:text-sm" onClick={() => document.getElementById("book-now")?.scrollIntoView({ behavior: "smooth" })}>
                Claim Offer <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-rows-2 gap-4 sm:gap-6 h-[280px] sm:h-[400px]">
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden glass-card group cursor-pointer border-white/10 p-5 sm:p-8 flex flex-col justify-center">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 blur-[50px] rounded-full" />
              <Badge className="w-fit mb-2 sm:mb-3 bg-accent/20 text-accent border-none text-[10px] sm:text-xs">Easy EMI</Badge>
              <h3 className="text-base sm:text-2xl font-bold text-white mb-1 sm:mb-2">0% Interest & No Down Payment</h3>
              <p className="text-white/60 text-xs sm:text-sm">Flexible financing options on all major credit cards and Bajaj Finserv.</p>
            </div>
            
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden glass-card group cursor-pointer border-white/10 p-5 sm:p-8 flex flex-col justify-center">
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-green-500/20 blur-[50px] rounded-full" />
              <Badge className="w-fit mb-2 sm:mb-3 bg-green-500/20 text-green-400 border-none text-[10px] sm:text-xs">Free Accessories</Badge>
              <h3 className="text-base sm:text-2xl font-bold text-white mb-1 sm:mb-2">Complimentary Case & Glass</h3>
              <p className="text-white/60 text-xs sm:text-sm">With every premium smartphone purchase above ₹50,000.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    { icon: Award, title: "Authorised Retailer", desc: "100% genuine products with brand warranty." },
    { icon: CheckCircle, title: "Best Price Guarantee", desc: "We match or beat online prices for premium phones." },
    { icon: HeadphonesIcon, title: "Expert Guidance", desc: "Unbiased advice to find the perfect phone for you." },
    { icon: CreditCard, title: "Easy Finance", desc: "Instant EMI approvals with zero down payment." },
    { icon: ShieldCheck, title: "After-Sales Support", desc: "Free data transfer and software setup assistance." }
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-card/30 border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/5 blur-[120px] rounded-[100%] pointer-events-none" />
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center mb-8 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Why Choose I-TUNES?</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6">
          {features.map((f, i) => (
            <div key={i} className="glass-card p-3.5 sm:p-6 rounded-xl sm:rounded-2xl flex flex-col items-center text-center hover:-translate-y-2 transition-transform duration-300">
              <div className="w-10 sm:w-14 h-10 sm:h-14 rounded-full bg-primary/10 flex items-center justify-center mb-2 sm:mb-4">
                <f.icon className="w-5 sm:w-7 h-5 sm:h-7 text-primary" />
              </div>
              <h3 className="font-bold text-white mb-1 sm:mb-2 text-xs sm:text-base">{f.title}</h3>
              <p className="text-[11px] sm:text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  return (
    <section className="py-12 sm:py-16 md:py-20 container mx-auto px-4 md:px-6 max-w-4xl">
      <div className="text-center mb-8 sm:mb-12">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Frequently Asked Questions</h2>
      </div>
      <Accordion type="single" collapsible className="w-full space-y-3 sm:space-y-4">
        {[
          { q: "Do I need to pay online to book a phone?", a: "No, booking online is completely free. You only pay when you pick up the device at our store or choose Cash on Delivery." },
          { q: "Do you offer EMI options without a credit card?", a: "Yes, we partner with Bajaj Finserv, HDB Financial, and offer debit card EMIs subject to eligibility." },
          { q: "Are all phones sealed and brand new?", a: "Absolutely. As an authorised retailer, we only sell brand new, sealed boxes with full manufacturer warranty." },
          { q: "Can I exchange my old phone?", a: "Yes, we offer competitive exchange values for your old smartphones. Bring it to the store for a quick evaluation." },
          { q: "Do you help with data transfer?", a: "Yes, our experts will help you transfer all your data from your old phone to the new one, completely free of charge." }
        ].map((faq, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="glass-card border-none rounded-xl px-4 sm:px-6">
            <AccordionTrigger className="text-sm sm:text-lg font-medium hover:no-underline hover:text-primary transition-colors text-left">{faq.q}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">{faq.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="bg-card pt-12 sm:pt-16 md:pt-20 pb-10 border-t border-white/10 relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-10 sm:mb-16">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
              <Smartphone className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold tracking-tight text-gradient">I-TUNES</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your ultimate destination for premium smartphones, genuine accessories, and expert guidance. Experience technology like never before.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Quick Links</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#home" className="hover:text-primary transition-colors">Home</a></li>
              <li><a href="#phones" className="hover:text-primary transition-colors">Smartphones</a></li>
              <li><a href="#offers" className="hover:text-primary transition-colors">Store Offers</a></li>
              <li><a href="#book-now" className="hover:text-primary transition-colors">Book Now</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Contact Us</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>KSRTC Commercial Complex, Main Road, Puttur. D. K.</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <span>88846 07590</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <span>80888 40567</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Store Hours</h4>
            <div className="glass-card p-4 rounded-xl space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between"><span>Mon - Sat:</span><span className="text-white font-medium">10:00 AM - 9:00 PM</span></div>
              <div className="flex justify-between"><span>Sunday:</span><span className="text-white font-medium">11:00 AM - 8:00 PM</span></div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} I-TUNES Mobile Experts. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="text-muted-foreground hover:text-white transition-colors text-xs">Privacy Policy</a>
            <a href="#" className="text-muted-foreground hover:text-white transition-colors text-xs">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Dummy Badge component for local usage if not imported properly above
function Badge({ className, children, variant }: any) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>{children}</span>;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => {
      setLoading(false);
      document.body.style.overflow = "auto";
    }, 1200);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "auto";
    };
  }, []);

  useEffect(() => {
    const toggle = () => setShowAdmin((v) => !v);
    window.addEventListener("itunes:toggle-admin", toggle);
    return () => window.removeEventListener("itunes:toggle-admin", toggle);
  }, []);

  return (
    <div className="min-h-[100dvh] bg-background text-foreground overflow-x-hidden selection:bg-primary/30 selection:text-white">
      <AnimatePresence>
        {loading && <Splash />}
      </AnimatePresence>

      <Navbar />

      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
      
      <main className={loading ? 'opacity-0' : 'opacity-100 transition-opacity duration-1000'}>
        <Hero />
        <BrandsBar />
        <Products />
        <OffersSection />
        <FeaturesSection />
        <BookingForm />
        <FAQSection />
      </main>

      {!loading && <Footer />}
    </div>
  );
}
