import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Sparkles, 
  Download, 
  Layers, 
  Menu, 
  X, 
  User,
  GraduationCap
} from 'lucide-react';

export function Header() {
  const [activeSection, setActiveSection] = useState('app-hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasResults, setHasResults] = useState(false);

  const navItems = [
    { id: 'app-hero', label: 'الرئيسية', icon: Compass },
    { id: 'features-container', label: 'أقسام المساعد', icon: Layers },
    { id: 'generator-form-container', label: 'المنشئ الذكي', icon: Sparkles },
    { id: 'result-section-container', label: 'النتائج والموارد', icon: Download, badge: true },
  ];

  // Monitor DOM for generated results dynamically
  useEffect(() => {
    const container = document.getElementById('result-section-container');
    if (container) {
      setHasResults(container.innerText.trim().length > 0);
    }

    const observer = new MutationObserver(() => {
      const targetContainer = document.getElementById('result-section-container');
      const hasContent = targetContainer && targetContainer.innerText.trim().length > 0;
      setHasResults(!!hasContent);
    });

    const rootElement = document.getElementById('root') || document.body;
    observer.observe(rootElement, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  // Sync scroll position with active header item
  useEffect(() => {
    const handleScrollState = () => {
      const scrollPos = window.scrollY + 250;
      
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScrollState);
    return () => window.removeEventListener('scroll', handleScrollState);
  }, []);

  const handleScroll = (e: React.MouseEvent, targetId: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    
    // Custom check for resources, if not generated yet, smooth scroll to generator and focus highlight
    if (targetId === 'result-section-container' && !hasResults) {
      const formElement = document.getElementById('generator-form-container');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Dynamic attention focus helper
        formElement.classList.remove('ring-[#133E7C]/30', 'ring-8');
        void formElement.offsetWidth; // Force reflow
        formElement.classList.add('ring-[#133E7C]/30', 'ring-8', 'transition-all', 'duration-500');
        
        setTimeout(() => {
          formElement.classList.remove('ring-[#133E7C]/30', 'ring-8');
        }, 2000);
        return;
      }
    }

    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(targetId);
    }
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#F2F4F4]/80 sticky top-0 z-50 transition-all duration-300 shadow-sm shadow-[#1A252F]/2">
      <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between" dir="rtl">
        
        {/* Logo and App Title */}
        <div className="flex items-center gap-3">
          <img 
            src="/src/assets/images/teacher_app_logo_1779185717795.png" 
            alt="Logo" 
            className="h-12 w-12 object-contain rounded-2xl shadow-md border border-[#F2F4F4] hover:rotate-3 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col text-right">
            <span className="text-xl font-black text-[#133E7C] tracking-tight">المعلم الآلي</span>
            <span className="text-[10px] text-[#D4AF37] font-black uppercase tracking-wider">الجيل الجيد • بيداغوجيا ذكية</span>
          </div>
        </div>
        
        {/* Desktop Navigation Link Tabs */}
        <nav className="hidden md:flex items-center gap-1.5 bg-[#F8F9F9] p-1.5 rounded-full border border-[#F2F4F4] relative">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleScroll(e, item.id)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-black rounded-full transition-all duration-300 relative select-none ${
                  isActive 
                    ? 'text-[#133E7C]' 
                    : 'text-[#7F8C8D] hover:text-[#133E7C]'
                }`}
              >
                {isActive && (
                  <motion.span 
                    layoutId="activeNavBackground"
                    className="absolute inset-0 bg-white rounded-full shadow-sm border border-[#FEF9E7]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                
                <span className="relative z-10 flex items-center gap-1.5">
                  <IconComponent size={14} className={isActive ? "text-[#133E7C]" : "text-[#BDC3C7]"} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`block w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full ${
                      hasResults 
                        ? 'bg-[#D4AF37] animate-ping' 
                        : 'bg-gray-300'
                    }`} />
                  )}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Call to action login button */}
        <div className="hidden md:flex items-center gap-4">
          <motion.button 
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="bg-[#133E7C] hover:bg-[#0D2C59] text-white border-b-2 border-[#D4AF37] px-5 py-2.5 rounded-2xl text-xs font-black shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <User size={14} className="text-[#D4AF37]" />
            <span>فضاء الأستاذ</span>
          </motion.button>
        </div>

        {/* Mobile Toggle Button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl border border-[#F2F4F4] hover:bg-[#FBFCFC] transition-colors"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X size={20} className="text-[#1A252F]" /> : <Menu size={20} className="text-[#1A252F]" />}
        </button>
      </div>

      {/* Mobile Menu Dynamic Slider Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[#F2F4F4]/80 bg-white shadow-inner overflow-hidden"
          >
            <div className="p-4 flex flex-col gap-2" dir="rtl">
              {navItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleScroll(e, item.id)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl transition-all duration-200 ${
                      isActive 
                        ? 'bg-[#FEF9E7] text-[#133E7C] font-black border-r-4 border-[#D4AF37]' 
                        : 'hover:bg-[#F8F9F9] text-[#5D6D7E] font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent size={18} className={isActive ? "text-[#133E7C]" : "text-[#7F8C8D]"} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                        hasResults 
                          ? 'bg-[#D4AF37] text-white animate-pulse' 
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {hasResults ? 'جاهز وطري' : 'غير متوفر'}
                      </span>
                    )}
                  </a>
                );
              })}
              <div className="pt-2 border-t border-[#F2F4F4] mt-2">
                <button 
                  className="w-full bg-[#133E7C] border-b-2 border-[#D4AF37] text-white py-3.5 rounded-2xl text-xs font-black shadow-md flex items-center justify-center gap-2 hover:bg-[#0D2C59] transition-transform active:scale-95"
                >
                  <User size={15} className="text-[#D4AF37]" />
                  <span>دخول فضاء الأستاذ</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
