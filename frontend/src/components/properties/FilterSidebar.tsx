import React, { useState, useEffect, useRef } from 'react';

interface FilterSidebarProps {
  onFilterChange?: (filters: any) => void;
  currency?: 'USD' | 'USD';
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ 
  onFilterChange,
  currency = 'USD' 
}) => {
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedPropertyType, setSelectedPropertyType] = useState<string[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000]);
  const [bedrooms, setBedrooms] = useState(0);
  const [bathrooms, setBathrooms] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [nearbyMosque, setNearbyMosque] = useState(false);
  const [nearbyMarket, setNearbyMarket] = useState(false);
  const isFirstRender = useRef(true);

  // Somali-specific property types
  const propertyTypes = [
    { id: 'apartment', label: 'Apartment', icon: 'apartment', somaliLabel: 'Guri' },
    { id: 'house', label: 'House', icon: 'house', somaliLabel: 'Aqal' },
    { id: 'villa', label: 'Villa', icon: 'villa', somaliLabel: 'Villa' },
    { id: 'office', label: 'Office', icon: 'business', somaliLabel: 'Xafiis' },
    { id: 'shop', label: 'Shop', icon: 'store', somaliLabel: 'Dukaan' },
    { id: 'land', label: 'Land', icon: 'terrain', somaliLabel: 'Dhul' },
  ];

  // Somali districts (Mogadishu focus)
  const somaliDistricts = [
    { id: 'hodan', label: 'Hodan', zone: 'North' },
    { id: 'waberi', label: 'Waberi', zone: 'South' },
    { id: 'karan', label: 'Karan', zone: 'North' },
    { id: 'hamar-jajab', label: 'Hamar Jajab', zone: 'Central' },
    { id: 'hamar-weyne', label: 'Hamar Weyne', zone: 'Central' },
    { id: 'dhere', label: 'Dhere', zone: 'South' },
    { id: 'bondhere', label: 'Bondhere', zone: 'North' },
    { id: 'yaqshid', label: 'Yaqshid', zone: 'North' },
    { id: 'boondheere', label: 'Boondheere', zone: 'Central' },
    { id: 'wardhiigleey', label: 'Wardhiigleey', zone: 'South' },
  ];

  const availabilityTypes = [
    // { id: 'sale', label: 'For Sale', somaliLabel: 'Iibka' },
    { id: 'rent', label: 'For Rent', somaliLabel: 'Kiro' },
    // { id: 'shortlet', label: 'Short Let', somaliLabel: 'Kiro Gaaban' },
  ];

  // Somali-relevant amenities
  const amenitiesList = [
    'Parking', 'Generator', 'Water Tank', 'Security', 'Mosque Nearby',
    'Market Access', 'Perimeter Wall', 'Staff Quarters', 'Well', 'Fenced',
    'Electricity', 'Road Access', 'Compound', 'Guard House',
  ];

  // Currency formatting for Somali Shilling (SOS)
  const formatPriceLabel = (value: number): string => {
    if (currency === 'USD') {
      if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
      if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
      return `$${value}`;
    } else {
      // SOS formatting (removing thousands for display)
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M SOS`;
      if (value >= 1000) return `${(value / 1000).toFixed(0)}K SOS`;
      return `${value} SOS`;
    }
  };

  // Auto-apply filters
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const filters: any = {};
    if (selectedLocation) filters.location = selectedLocation;
    if (selectedDistrict) filters.district = selectedDistrict;
    if (selectedPropertyType.length > 0) filters.propertyType = selectedPropertyType;
    if (selectedAvailability) filters.availability = selectedAvailability;
    if (priceRange[0] > 0 || priceRange[1] < 1000000) filters.priceRange = priceRange;
    if (bedrooms > 0) filters.bedrooms = bedrooms;
    if (bathrooms > 0) filters.bathrooms = bathrooms;
    if (selectedAmenities.length > 0) filters.amenities = selectedAmenities;
    if (nearbyMosque) filters.nearbyMosque = true;
    if (nearbyMarket) filters.nearbyMarket = true;

    onFilterChange?.(filters);
  }, [selectedLocation, selectedDistrict, selectedPropertyType, selectedAvailability, 
      priceRange, bedrooms, bathrooms, selectedAmenities, nearbyMosque, nearbyMarket]);

  const handleReset = () => {
    setSelectedLocation('');
    setSelectedDistrict('');
    setSelectedPropertyType([]);
    setSelectedAvailability('');
    setPriceRange([0, 1000000]);
    setBedrooms(0);
    setBathrooms(0);
    setSelectedAmenities([]);
    setNearbyMosque(false);
    setNearbyMarket(false);
    onFilterChange?.({});
  };

  const togglePropertyType = (type: string) => {
    if (selectedPropertyType.includes(type)) {
      setSelectedPropertyType(selectedPropertyType.filter(t => t !== type));
    } else {
      setSelectedPropertyType([...selectedPropertyType, type]);
    }
  };

  const toggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  return (
    <div className="w-[359px] bg-white border-r border-[#E6E0DA] h-screen sticky top-20 overflow-y-auto pb-24">
      <div className="p-6">
        {/* Header with Somali touch */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-manrope font-extralight text-lg text-[#111827]">
            Raadi Guri {/* "Search Home" in Somali */}
          </h2>
          <button 
            onClick={handleReset}
            className="font-manrope font-extralight text-sm text-[#D4755B] hover:underline"
          >
            Reset all
          </button>
        </div>

        {/* Location Filter with Districts */}
        <div className="mb-8 border-b border-[#F5F1E8] pb-8">
          <h3 className="font-manrope font-bold text-sm text-[#111827] mb-4 uppercase tracking-wider">
            District
          </h3>
          
          {/* District Dropdown */}
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="w-full bg-[#F5F1E8] border border-[#EBE5DE] rounded-lg px-4 py-3 font-manrope text-sm text-[#111827] focus:outline-none focus:border-[#D4755B] mb-3"
          >
            <option value="">All Districts</option>
            {somaliDistricts.map((district) => (
              <option key={district.id} value={district.id}>
                {district.label}
              </option>
            ))}
          </select>

          {/* Location Search */}
          <div className="relative">
            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-lg">
              location_on
            </span>
            <input
              type="text"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              placeholder="Street or landmark..."
              className="w-full bg-[#F5F1E8] border border-[#EBE5DE] rounded-lg pl-10 pr-4 py-3 font-manrope text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#D4755B] transition-all"
            />
          </div>
        </div>

        {/* Availability with Somali labels */}
        <div className="mb-8 border-b border-[#F5F1E8] pb-8">
          <h3 className="font-manrope font-bold text-sm text-[#111827] mb-4 uppercase tracking-wider">
            Heerka {/* "Type" in Somali */}
          </h3>
          <div className="flex gap-3">
            {availabilityTypes.map((avail) => (
              <button
                key={avail.id}
                onClick={() => setSelectedAvailability(selectedAvailability === avail.id ? '' : avail.id)}
                className={`flex-1 h-11 rounded-xl border font-manrope font-bold text-sm transition-all ${
                  selectedAvailability === avail.id
                    ? 'bg-[#D4755B] border-[#D4755B] text-white shadow-md'
                    : 'bg-white border-[#E6E0DA] text-[#6B7280] hover:border-[#D4755B] hover:text-[#D4755B]'
                }`}
                title={avail.somaliLabel}
              >
                {avail.label}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range with currency toggle */}
        <div className="mb-8 border-b border-[#F5F1E8] pb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-manrope font-bold text-sm text-[#111827] uppercase tracking-wider">
              Qiimaha {/* "Price" in Somali */}
            </h3>
            <span className="font-space-mono text-sm text-[#D4755B]">
              {formatPriceLabel(priceRange[0])} - {formatPriceLabel(priceRange[1])}
            </span>
          </div>

          {/* Min slider */}
          <label className="font-manrope text-xs text-[#9CA3AF] mb-1 block">Min</label>
          <div className="relative mb-4 px-2">
            <input
              type="range"
              min="0"
              max="1000000"
              step={currency === 'USD' ? '1000' : '10000'}
              value={priceRange[0]}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (val < priceRange[1]) setPriceRange([val, priceRange[1]]);
              }}
              className="w-full h-1.5 bg-[#E6E0DA] rounded-full appearance-none cursor-pointer accent-[#D4755B]"
            />
          </div>

          {/* Max slider */}
          <label className="font-manrope text-xs text-[#9CA3AF] mb-1 block">Max</label>
          <div className="relative mb-2 px-2">
            <input
              type="range"
              min="0"
              max="1000000"
              step={currency === 'USD' ? '1000' : '10000'}
              value={priceRange[1]}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (val > priceRange[0]) setPriceRange([priceRange[0], val]);
              }}
              className="w-full h-1.5 bg-[#E6E0DA] rounded-full appearance-none cursor-pointer accent-[#D4755B]"
            />
          </div>
          <div className="flex justify-between px-1">
             <span className="font-manrope text-xs text-[#9CA3AF]">{currency === 'USD' ? '$0' : '0 USD'}</span>
             <span className="font-manrope text-xs text-[#9CA3AF]">{currency === 'USD' ? '$1M' : '1M USD'}</span>
          </div>
        </div>

        {/* Property Type with more options */}
        <div className="mb-8 border-b border-[#F5F1E8] pb-8">
          <h3 className="font-manrope font-bold text-sm text-[#111827] mb-4 uppercase tracking-wider">
            Nooca Guriga {/* "Property Type" in Somali */}
          </h3>
          
          <div className="grid grid-cols-2 gap-3">
            {propertyTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => togglePropertyType(type.label)}
                className={`h-[80px] rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                  selectedPropertyType.includes(type.label)
                    ? 'bg-[#D4755B] border-[#D4755B] text-white shadow-md'
                    : 'bg-white border-[#E6E0DA] text-[#6B7280] hover:border-[#D4755B] hover:text-[#D4755B]'
                }`}
                title={type.somaliLabel}
              >
                <span className="material-icons text-2xl">
                  {type.icon}
                </span>
                <span className="font-manrope font-medium text-sm">
                  {type.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bedrooms */}
        <div className="mb-8 border-b border-[#F5F1E8] pb-8">
          <h3 className="font-manrope font-bold text-sm text-[#111827] mb-4 uppercase tracking-wider">
            Qolalka Jiifka {/* "Bedrooms" in Somali */}
          </h3>
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                onClick={() => setBedrooms(num)}
                className={`flex-1 h-10 rounded-lg font-manrope font-bold text-sm border transition-all ${
                  bedrooms === num
                    ? 'bg-[#D4755B] border-[#D4755B] text-white'
                    : 'bg-white border-[#E6E0DA] text-[#6B7280] hover:border-[#D4755B]'
                }`}
              >
                {num === 0 ? 'Any' : num === 5 ? '5+' : num}
              </button>
            ))}
          </div>
        </div>

        {/* Bathrooms */}
        <div className="mb-8 border-b border-[#F5F1E8] pb-8">
          <h3 className="font-manrope font-bold text-sm text-[#111827] mb-4 uppercase tracking-wider">
            Musqulaha {/* "Bathrooms" in Somali */}
          </h3>
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4].map((num) => (
              <button
                key={num}
                onClick={() => setBathrooms(num)}
                className={`flex-1 h-10 rounded-lg font-manrope font-bold text-sm border transition-all ${
                  bathrooms === num
                    ? 'bg-[#D4755B] border-[#D4755B] text-white'
                    : 'bg-white border-[#E6E0DA] text-[#6B7280] hover:border-[#D4755B]'
                }`}
              >
                {num === 0 ? 'Any' : num === 4 ? '4+' : num}
              </button>
            ))}
          </div>
        </div>

        {/* Somali-specific features */}
        <div className="mb-8 border-b border-[#F5F1E8] pb-8">
          <h3 className="font-manrope font-bold text-sm text-[#111827] mb-4 uppercase tracking-wider">
            Proximity
          </h3>
          
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 rounded-lg border border-[#E6E0DA] cursor-pointer hover:border-[#D4755B] transition-all">
              <input
                type="checkbox"
                checked={nearbyMosque}
                onChange={() => setNearbyMosque(!nearbyMosque)}
                className="w-4 h-4 accent-[#D4755B]"
              />
              <span className="font-manrope text-sm text-[#4B5563]">
                Near Mosque (Masjid)
              </span>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-lg border border-[#E6E0DA] cursor-pointer hover:border-[#D4755B] transition-all">
              <input
                type="checkbox"
                checked={nearbyMarket}
                onChange={() => setNearbyMarket(!nearbyMarket)}
                className="w-4 h-4 accent-[#D4755B]"
              />
              <span className="font-manrope text-sm text-[#4B5563]">
                Near Market (Suuq)
              </span>
            </label>
          </div>
        </div>

        {/* Amenities */}
        <div className="mb-8">
          <h3 className="font-manrope font-bold text-sm text-[#111827] mb-4 uppercase tracking-wider">
            Adeegyada {/* "Amenities" in Somali */}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {amenitiesList.map((amenity) => (
              <label 
                key={amenity}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedAmenities.includes(amenity)
                    ? 'bg-[rgba(212,117,91,0.05)] border-[#D4755B]'
                    : 'bg-white border-[#E6E0DA] hover:border-[#D4755B]'
                }`}
              >
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                  selectedAmenities.includes(amenity)
                    ? 'bg-[#D4755B] border-[#D4755B]'
                    : 'bg-white border-[#D1D5DB]'
                }`}>
                  {selectedAmenities.includes(amenity) && (
                    <span className="material-icons text-white text-xs font-bold">check</span>
                  )}
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={selectedAmenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                />
                <span className={`font-manrope text-sm ${
                   selectedAmenities.includes(amenity) ? 'text-[#D4755B] font-semibold' : 'text-[#4B5563]'
                }`}>
                  {amenity}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Reset Filters Button */}
        <button
          onClick={handleReset}
          className="w-full bg-transparent border border-[#D4755B] text-[#D4755B] font-manrope font-bold text-base py-4 rounded-xl transition-all hover:bg-[#D4755B] hover:text-white sticky bottom-0"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
};

export default FilterSidebar;