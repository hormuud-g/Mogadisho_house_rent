import React from 'react';

const ContactMapSection: React.FC = () => {
  // Macluumaadka goobta
  const officeLocation = {
    address: "Waxaad naga heli kartaa xafiiska BuildEstate",
    fullAddress: "Building No. 123, Road 45, District 67, Mogadishu, Somalia",
    googleMapsLink: "https://maps.google.com/?q=Mogadishu+Somalia+BuildEstate",
    phone: "+252 61 234 5678",
    email: "info@buildestate.so",
    workingHours: "Isniin - Jimce: 8:00 AM - 5:00 PM"
  };

  const handleViewOnMaps = () => {
    window.open(officeLocation.googleMapsLink, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="bg-[#F2EFE9] py-16">
      <div className="max-w-[1280px] mx-auto px-8">
        {/* Cinwaanka Qaybta */}
        <div className="text-center mb-12">
          <h2 className="font-syne font-bold text-3xl md:text-4xl text-[#221410] mb-3">
            Nala Soo Xiriir
          </h2>
          <p className="font-manrope text-lg text-[#4A3F3A] max-w-2xl mx-auto">
            Waxaad soo booqan kartaa xafiiskayaga ama nagala soo xiriiri karta siyaabaha hoos ku qoran
          </p>
        </div>

        {/* Macluumaadka Xafiiska */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {/* Cinwaanka */}
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-[#D4755B] bg-opacity-10 rounded-lg flex items-center justify-center mb-4">
              <span className="material-icons text-2xl text-[#D4755B]">
                location_on
              </span>
            </div>
            <h3 className="font-syne font-bold text-lg text-[#221410] mb-2">
              Cinwaanka
            </h3>
            <p className="font-manrope text-[#4A3F3A] mb-3">
              {officeLocation.fullAddress}
            </p>
            <button 
              onClick={handleViewOnMaps}
              className="font-manrope text-sm text-[#D4755B] hover:text-[#B85A40] flex items-center gap-1 group"
            >
              Google Maps ku arag
              <span className="material-icons text-base group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </div>

          {/* Telefoonka */}
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-[#D4755B] bg-opacity-10 rounded-lg flex items-center justify-center mb-4">
              <span className="material-icons text-2xl text-[#D4755B]">
                phone
              </span>
            </div>
            <h3 className="font-syne font-bold text-lg text-[#221410] mb-2">
              Telefoonka
            </h3>
            <p className="font-manrope text-[#4A3F3A] mb-3">
              {officeLocation.phone}
            </p>
            <a 
              href={`tel:${officeLocation.phone}`}
              className="font-manrope text-sm text-[#D4755B] hover:text-[#B85A40] flex items-center gap-1 group"
            >
              Wac hadda
              <span className="material-icons text-base group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </a>
          </div>

          {/* Email */}
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-[#D4755B] bg-opacity-10 rounded-lg flex items-center justify-center mb-4">
              <span className="material-icons text-2xl text-[#D4755B]">
                email
              </span>
            </div>
            <h3 className="font-syne font-bold text-lg text-[#221410] mb-2">
              Email
            </h3>
            <p className="font-manrope text-[#4A3F3A] mb-3">
              {officeLocation.email}
            </p>
            <a 
              href={`mailto:${officeLocation.email}`}
              className="font-manrope text-sm text-[#D4755B] hover:text-[#B85A40] flex items-center gap-1 group"
            >
              Fariin dir
              <span className="material-icons text-base group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </a>
          </div>

          {/* Saacadaha Shaqada */}
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-[#D4755B] bg-opacity-10 rounded-lg flex items-center justify-center mb-4">
              <span className="material-icons text-2xl text-[#D4755B]">
                schedule
              </span>
            </div>
            <h3 className="font-syne font-bold text-lg text-[#221410] mb-2">
              Saacadaha Shaqada
            </h3>
            <p className="font-manrope text-[#4A3F3A]">
              {officeLocation.workingHours}
            </p>
          </div>
        </div>

        {/* Badhan Google Maps (Optional) */}
        <div className="text-center mt-10">
          <button
            onClick={handleViewOnMaps}
            className="inline-flex items-center gap-2 bg-white border border-[#E6E0DA] hover:border-[#D4755B] px-6 py-3 rounded-lg transition-all duration-300 group"
          >
            <span className="material-icons text-[#D4755B]">
              map
            </span>
            <span className="font-manrope text-[#221410]">
            Google Maps ku arag goobtayada
            </span>
            <span className="material-icons text-[#D4755B] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default ContactMapSection;