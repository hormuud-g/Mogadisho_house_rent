import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Youtube, MapPin, Phone, Mail, Home } from 'lucide-react';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Isdiiwaangalin wargeyska:', email);
    // TODO: Submit to backend
    setEmail('');
  };

  return (
    <footer className="bg-[#111827] text-white">
      <div className="max-w-[1280px] mx-auto px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div>
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#D4755B] rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <span className="font-fraunces text-2xl font-bold">Muqdisho House Rent</span>
            </Link>
            <p className="font-manrope font-extralight text-[#9ca3af] text-sm leading-relaxed mb-6">
              Muqdisho House Rent waa shirkad guryo kiro ah oo ku taal magaalada Muqdisho. Waxaan kuu fududeynaynaa helitaanka guryo kirada ah, iyadoo la hubinayo tayada iyo amniga.
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              <a 
                href="https://facebook.com/muqdishohouserent" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-[rgba(255,255,255,0.05)] hover:bg-[#D4755B] border border-[rgba(255,255,255,0.1)] rounded-lg flex items-center justify-center transition-all group"
              >
                <Facebook className="w-5 h-5 text-[#9ca3af] group-hover:text-white transition-colors" />
              </a>
              <a 
                href="https://twitter.com/muqdishohouse" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-[rgba(255,255,255,0.05)] hover:bg-[#D4755B] border border-[rgba(255,255,255,0.1)] rounded-lg flex items-center justify-center transition-all group"
              >
                <Twitter className="w-5 h-5 text-[#9ca3af] group-hover:text-white transition-colors" />
              </a>
              <a 
                href="https://instagram.com/muqdishohouserent" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-[rgba(255,255,255,0.05)] hover:bg-[#D4755B] border border-[rgba(255,255,255,0.1)] rounded-lg flex items-center justify-center transition-all group"
              >
                <Instagram className="w-5 h-5 text-[#9ca3af] group-hover:text-white transition-colors" />
              </a>
              <a 
                href="https://linkedin.com/company/muqdishohouse" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-[rgba(255,255,255,0.05)] hover:bg-[#D4755B] border border-[rgba(255,255,255,0.1)] rounded-lg flex items-center justify-center transition-all group"
              >
                <Linkedin className="w-5 h-5 text-[#9ca3af] group-hover:text-white transition-colors" />
              </a>
              <a 
                href="https://youtube.com/muqdishohouse" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-[rgba(255,255,255,0.05)] hover:bg-[#D4755B] border border-[rgba(255,255,255,0.1)] rounded-lg flex items-center justify-center transition-all group"
              >
                <Youtube className="w-5 h-5 text-[#9ca3af] group-hover:text-white transition-colors" />
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className="font-syne font-bold text-white text-lg mb-6">Xiriirin Degdeg ah</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/properties" className="font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white hover:pl-2 transition-all inline-block">
                  Guryaha Kirada
                </Link>
              </li>
              <li>
                <Link to="/properties/type/apartment" className="font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white hover:pl-2 transition-all inline-block">
                  Guryo
                </Link>
              </li>
              <li>
                <Link to="/properties/type/house" className="font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white hover:pl-2 transition-all inline-block">
                  Villada
                </Link>
              </li>
              <li>
                <Link to="/properties/type/office" className="font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white hover:pl-2 transition-all inline-block">
                  Xafiisyada
                </Link>
              </li>
              <li>
                <Link to="/about" className="font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white hover:pl-2 transition-all inline-block">
                  Nagu Saabsan
                </Link>
              </li>
              <li>
                <Link to="/contact" className="font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white hover:pl-2 transition-all inline-block">
                  Nala Soo Xiriir
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info Column */}
          <div>
            <h4 className="font-syne font-bold text-white text-lg mb-6">Macluumaadka Xiriirka</h4>
            <ul className="space-y-4">
              <li>
                <a href="https://maps.google.com/?q=Mogadishu+Somalia" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white transition-colors group">
                  <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#D4755B]" />
                  <span className="leading-relaxed">
                    Wadada Maka Al-Mukarama,<br />
                    Xamar Weyne, Muqdisho,<br />
                    Soomaaliya
                  </span>
                </a>
              </li>
              <li>
                <a href="tel:+252612345678" className="flex items-center gap-3 font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white transition-colors">
                  <Phone className="w-5 h-5 flex-shrink-0 text-[#D4755B]" />
                  <span>+252 61 234 5678</span>
                </a>
              </li>
              <li>
                <a href="tel:+252682345678" className="flex items-center gap-3 font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white transition-colors">
                  <Phone className="w-5 h-5 flex-shrink-0 text-[#D4755B]" />
                  <span>+252 68 234 5678</span>
                </a>
              </li>
              <li>
                <a href="mailto:info@muqdishohouse.so" className="flex items-center gap-3 font-manrope font-extralight text-[#9ca3af] text-sm hover:text-white transition-colors">
                  <Mail className="w-5 h-5 flex-shrink-0 text-[#D4755B]" />
                  <span>info@muqdishohouse.so</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h4 className="font-syne font-bold text-white text-lg mb-6">La Soco Wararkayada</h4>
            <p className="font-manrope font-extralight text-[#9ca3af] text-sm mb-4 leading-relaxed">
              Isdiiwaangali wargeyskayaga si aad uhesho guryaha cusub ee kirada ah, qiimaha suuqa, iyo dalabyo gaar ah.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Emailkaaga"
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] rounded-lg px-4 py-3 font-manrope font-extralight text-sm text-white placeholder:text-[#6b7280] focus:outline-none focus:border-[#D4755B] transition-colors"
                required
              />
              <button 
                type="submit"
                className="w-full bg-[#D4755B] hover:bg-[#C05621] text-white font-manrope font-bold text-sm px-4 py-3 rounded-lg transition-all shadow-lg hover:shadow-xl"
              >
                Isdiiwaangali
              </button>
            </form>
            <p className="font-manrope font-extralight text-[#6b7280] text-xs mt-3">
              Waxaan ixtiraamaynaa sirtaada. Waqti kasta waad ka bixi kartaa.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[rgba(255,255,255,0.1)] pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="font-manrope font-extralight text-[#6b7280] text-sm text-center md:text-left">
              © 2026 Muqdisho House Rent. Dhamaan xuquuqaha way xifsan yihiin.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <a href="#" className="font-manrope font-extralight text-[#6b7280] text-sm hover:text-white transition-colors">
                Qaanuunka Gaarka
              </a>
              <a href="#" className="font-manrope font-extralight text-[#6b7280] text-sm hover:text-white transition-colors">
                Shuruudaha Adeegga
              </a>
              <a href="#" className="font-manrope font-extralight text-[#6b7280] text-sm hover:text-white transition-colors">
                Habka Kirada
              </a>
              <a href="#" className="font-manrope font-extralight text-[#6b7280] text-sm hover:text-white transition-colors">
                Khariidadda
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;