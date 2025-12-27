import React, { useState, useMemo, useEffect } from 'react';
import ParkingMap from './components/ParkingMap';
import KarurMap from './components/KarurMap';
import StatsDashboard from './components/StatsDashboard';
import BookingModal from './components/BookingModal';
import NavigationModal from './components/NavigationModal';
import AIConsultant from './components/AIConsultant';
import PaymentHistory from './components/PaymentHistory';
import Logo from './components/Logo';
import { ParkingSpot, SpotStatus, SpotType, BookingRequest, Stats, ParkingLocation, Transaction } from './types';

// Karur City Parking Locations
const LOCATIONS: ParkingLocation[] = [
  // Different pricing based on location popularity and demand
  { id: 'loc_1', name: 'Karur Bus Stand', address: 'Erode Main Road, Karur, Tamil Nadu 639001', hourlyRate: 35.00, totalSpots: 80 },
  { id: 'loc_2', name: 'Karur Railway Station', address: 'Station Road, Karur, Tamil Nadu 639001', hourlyRate: 40.00, totalSpots: 60 },
  { id: 'loc_3', name: 'Kalyana Pasupatheeswarar Temple', address: 'Temple Street, Karur, Tamil Nadu 639001', hourlyRate: 25.00, totalSpots: 100 },
  { id: 'loc_4', name: 'Karur District Collectorate', address: 'Collectorate Complex, Karur, Tamil Nadu 639001', hourlyRate: 45.00, totalSpots: 50 },
  { id: 'loc_5', name: 'VOC Market', address: 'V.O.C. Street, Karur, Tamil Nadu 639001', hourlyRate: 30.00, totalSpots: 120 },
  { id: 'loc_6', name: 'Amaravathi River Park', address: 'Amaravathi Road, Karur, Tamil Nadu 639002', hourlyRate: 20.00, totalSpots: 40 },
  { id: 'loc_7', name: 'Karur Medical College', address: 'Karur Medical College Road, Karur, Tamil Nadu 639004', hourlyRate: 25.00, totalSpots: 200 },
  { id: 'loc_8', name: 'Texvalley Shopping Complex', address: 'Thanthoni Road, Karur, Tamil Nadu 639003', hourlyRate: 50.00, totalSpots: 150 },
];

// Generate some mock spots for a location
const generateSpots = (prefix: string): ParkingSpot[] => {
  const spots: ParkingSpot[] = [];
  const floors = 2;
  const spotsPerFloor = 15;
  
  for (let f = 1; f <= floors; f++) {
    for (let i = 1; i <= spotsPerFloor; i++) {
      const id = `${prefix}-${f}${i.toString().padStart(2, '0')}`;
      // Randomize status and type
      const rand = Math.random();
      let status = SpotStatus.AVAILABLE;
      if (rand > 0.75) status = SpotStatus.OCCUPIED;
      else if (rand > 0.85) status = SpotStatus.RESERVED;

      let type = SpotType.STANDARD;
      if (i % 6 === 0) type = SpotType.EV;
      else if (i === 1) type = SpotType.DISABLED;
      else if (i > 12) type = SpotType.COMPACT;

      spots.push({
        id,
        label: `${f === 1 ? 'Ground' : 'First'}-${i}`,
        type,
        status,
        floor: f,
      });
    }
  }
  return spots;
};

// Initial Data Map for Karur Locations
const INITIAL_DATA: Record<string, ParkingSpot[]> = {
  'loc_1': generateSpots('KBS'), // Karur Bus Stand
  'loc_2': generateSpots('KRS'), // Karur Railway Station  
  'loc_3': generateSpots('KLT'), // Kalyana Temple
  'loc_4': generateSpots('KDC'), // District Collectorate
  'loc_5': generateSpots('VOC'), // VOC Market
  'loc_6': generateSpots('ARP'), // Amaravathi River Park
  'loc_7': generateSpots('KMC'), // Karur Medical College
  'loc_8': generateSpots('TXV'), // Texvalley Shopping Complex
};

const App: React.FC = () => {
  const [currentLocationId, setCurrentLocationId] = useState<string>(LOCATIONS[0].id);
  const [allSpots, setAllSpots] = useState<Record<string, ParkingSpot[]>>(INITIAL_DATA);
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [highlightedSpotId, setHighlightedSpotId] = useState<string | null>(null);
  const [totalRevenue, setTotalRevenue] = useState(12500.00); // Updated for Karur market pricing
  const [paymentHistory, setPaymentHistory] = useState<Transaction[]>([]);
  const [showMapView, setShowMapView] = useState(false); // Toggle between parking spots and city map
  const [showRouteToLocation, setShowRouteToLocation] = useState(false); // Show route to selected location
  const [notification, setNotification] = useState<string | null>(null); // Notification message
  const [showNavigation, setShowNavigation] = useState(false); // Show navigation modal
  const [showSplash, setShowSplash] = useState(true); // Show initial splash/logo
  
  // Real-time Clock State
  const [currentTime, setCurrentTime] = useState(new Date());  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Splash timeout: hide splash after a short delay so the app continues
  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(t);
  }, []);

  const currentLocation = LOCATIONS.find(l => l.id === currentLocationId) || LOCATIONS[0];
  const currentSpots = allSpots[currentLocationId];

  // Derived Statistics
  const stats: Stats = useMemo(() => {
    return {
      total: currentSpots.length,
      available: currentSpots.filter(s => s.status === SpotStatus.AVAILABLE).length,
      occupied: currentSpots.filter(s => s.status === SpotStatus.OCCUPIED).length,
      reserved: currentSpots.filter(s => s.status === SpotStatus.RESERVED).length,
      revenue: totalRevenue
    };
  }, [currentSpots, totalRevenue]);

  // Handlers
  const handleSpotClick = (spot: ParkingSpot) => {
    if (spot.status === SpotStatus.AVAILABLE) {
      setSelectedSpot(spot);
      setIsModalOpen(true);
    }
  };

  const handleTransactionComplete = (transaction: Transaction) => {
    setAllSpots(prev => {
      const locSpots = [...prev[transaction.locationId]];
      const spotIndex = locSpots.findIndex(s => s.id === transaction.spotId);
      
      if (spotIndex !== -1) {
        locSpots[spotIndex] = {
          ...locSpots[spotIndex],
          status: SpotStatus.RESERVED,
          bookedBy: transaction.licensePlate,
          bookedAt: Date.now()
        };
      }
      
      return {
        ...prev,
        [transaction.locationId]: locSpots
      };
    });

    setTotalRevenue(prev => prev + transaction.totalAmount);
    setPaymentHistory(prev => [...prev, transaction]);
    
    // Clear highlight if the booked spot was highlighted
    if (highlightedSpotId === transaction.spotId) {
      setHighlightedSpotId(null);
    }
  };

  const handleAIRecommendation = (spotId: string) => {
    setHighlightedSpotId(spotId);
    const element = document.getElementById(`spot-${spotId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Handle location selection
  const handleLocationSelect = (locationId: string) => {
    setCurrentLocationId(locationId);
    setShowMapView(false); // Always show parking slots when location is selected
    setShowRouteToLocation(false);
    setHighlightedSpotId(null);
    
    // Show notification
    const location = LOCATIONS.find(loc => loc.id === locationId);
    if (location) {
      setNotification(`📍 Switched to ${location.name} - Showing available parking slots`);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // Handle showing route to location
  const handleShowRoute = () => {
    setShowRouteToLocation(true);
    setShowMapView(true); // Switch to map view to show route
    setShowNavigation(true); // Open navigation modal
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-slate-100 flex flex-col font-sans">
      {/* Splash / logo overlay shown on initial load */}
      {showSplash && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-white via-slate-50 to-blue-50 transition-all duration-1000 ease-out">
          <div className="flex flex-col items-center gap-6 transform transition-all duration-1000 ease-out animate-in fade-in slide-in-from-bottom-4">
            <div className="transform transition-all duration-700 ease-out hover:scale-105">
              <Logo width={240} height={72} />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full animate-pulse" />
              <div className="w-32 h-0.5 bg-gradient-to-r from-purple-400 via-blue-500 to-pink-400 rounded-full animate-pulse" />
              <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-pulse" />
            </div>
            <p className="text-sm text-slate-500 font-medium animate-pulse">Initializing SmartPark...</p>
          </div>
        </div>
      )}
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border-b border-blue-800 sticky top-0 z-40 backdrop-blur-md shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center transform hover:scale-105 transition-all duration-300">
                <Logo width={120} height={36} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">SmartPark <span className="text-orange-400">Karur</span></h1>
                <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest">Tamil Nadu's Smart Parking</p>
              </div>
            </div>
            
            {/* Center: Real-time Clock & Map Toggle */}
            <div className="hidden lg:flex items-center gap-4">
               <div className="bg-slate-800/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-600 text-center">
                 <span className="text-xs font-semibold text-slate-300 uppercase tracking-widest block">{currentTime.toLocaleDateString()}</span>
                 <span className="text-lg font-mono font-bold text-white leading-none">{currentTime.toLocaleTimeString()}</span>
               </div>
               
               <div className="bg-slate-800/80 backdrop-blur-md rounded-xl border border-slate-600 overflow-hidden">
                 <button
                   onClick={() => setShowMapView(false)}
                   className={`px-4 py-2 text-sm font-semibold transition-all ${!showMapView 
                     ? 'bg-blue-600 text-white' 
                     : 'text-slate-300 hover:text-white'}`}
                 >
                   Parking View
                 </button>
                 <button
                   onClick={() => setShowMapView(true)}
                   className={`px-4 py-2 text-sm font-semibold transition-all ${showMapView 
                     ? 'bg-blue-600 text-white' 
                     : 'text-slate-300 hover:text-white'}`}
                 >
                   City Map
                 </button>
               </div>
            </div>
            
            {/* Location Selector & Profile */}
            <div className="flex items-center gap-4">
               <div className="hidden md:block text-right mr-2">
                 <p className="text-[10px] text-blue-200 uppercase font-bold tracking-wider">Select Location</p>
               </div>
               <div className="relative">
                 <select 
                   value={currentLocationId}
                   onChange={(e) => handleLocationSelect(e.target.value)}
                   className="appearance-none bg-slate-800/80 backdrop-blur-md border border-slate-600 text-white font-semibold rounded-xl pl-4 pr-10 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none cursor-pointer hover:bg-slate-700/80 transition-all"
                 >
                   {LOCATIONS.map(loc => (
                     <option key={loc.id} value={loc.id} className="bg-slate-800 text-white">{loc.name}</option>
                   ))}
                 </select>
                 <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-300">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                 </div>
               </div>

               <div className="w-px h-8 bg-slate-600 mx-2"></div>
               
               <button 
                onClick={() => setIsHistoryOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 backdrop-blur-md border border-slate-600 text-slate-200 hover:bg-slate-700/80 transition-all hover:scale-105"
               >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 overflow-hidden border-2 border-white/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">KR</span>
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold">History</span>
               </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Notification */}
      {notification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-top duration-300">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl shadow-lg border border-blue-500 flex items-center gap-3">
            <svg className="w-5 h-5 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium text-sm">{notification}</span>
            <button 
              onClick={() => setNotification(null)}
              className="ml-2 text-blue-200 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Map/Parking View (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Enhanced Promo Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden group border border-blue-800">
                <div className="absolute inset-0 opacity-30 bg-gradient-to-br from-blue-600/20 to-purple-600/20"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="bg-gradient-to-r from-orange-500 to-red-500 text-xs font-bold px-3 py-1 rounded-full text-white shadow-lg animate-pulse">🔴 LIVE</span>
                    <h1 className="text-3xl md:text-4xl font-bold">
                      Parking at <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-200">{currentLocation.name}</span>
                    </h1>
                  </div>
                  <p className="opacity-90 max-w-2xl text-lg font-light mb-4">
                    Smart parking solutions for Karur city. First 30 minutes <span className="font-bold text-emerald-300 bg-emerald-900/30 px-2 py-1 rounded">FREE</span> for all electric vehicles.
                  </p>
                  <div className="flex items-center gap-4 text-sm mb-6">
                    <span className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-green-300">Available Spots: {stats.available}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                      <span className="text-orange-300">Rate: ₹{currentLocation.hourlyRate}/hr</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={handleShowRoute}
                      className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 13l-6-3" />
                      </svg>
                      Get Directions
                    </button>
                    <div className="text-xs text-blue-200 bg-blue-900/30 px-3 py-2 rounded-lg">
                      📍 {currentLocation.address}
                    </div>
                  </div>
                </div>
                {/* Enhanced Tamil Pattern Element */}
                <div className="absolute -right-16 -bottom-16 opacity-20 rotate-12 transition-transform group-hover:rotate-0 duration-700">
                  <svg width="240" height="240" viewBox="0 0 100 100" fill="currentColor">
                    <path d="M50 10 L90 50 L50 90 L10 50 Z" opacity="0.6"/>
                    <circle cx="50" cy="50" r="25" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.8"/>
                    <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4"/>
                  </svg>
                </div>
            </div>
            
            {/* Mobile Map Toggle */}
            <div className="lg:hidden bg-white rounded-2xl p-4 shadow-lg border border-slate-200">
              <div className="flex items-center justify-center">
                <div className="bg-slate-100 rounded-xl p-1 flex">
                  <button
                    onClick={() => setShowMapView(false)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${!showMapView 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'text-slate-600 hover:text-slate-800'}`}
                  >
                    🅿️ Parking View
                  </button>
                  <button
                    onClick={() => setShowMapView(true)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${showMapView 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'text-slate-600 hover:text-slate-800'}`}
                  >
                    🗺️ City Map
                  </button>
                </div>
              </div>
            </div>

            {/* Conditional Rendering: City Map or Parking Spots */}
            {showMapView ? (
              <KarurMap 
                locations={LOCATIONS}
                selectedLocationId={currentLocationId}
                onLocationSelect={handleLocationSelect}
                showRoute={showRouteToLocation}
              />
            ) : (
              <ParkingMap 
                location={currentLocation}
                spots={currentSpots} 
                onSpotClick={handleSpotClick} 
                highlightedSpotId={highlightedSpotId}
              />
            )}
          </div>

          {/* Right Column: Enhanced Stats & AI (4 cols) */}
          <div className="lg:col-span-4 space-y-6 flex flex-col">
            <div className="h-auto">
               <StatsDashboard stats={stats} />
            </div>
            
            {/* Enhanced Revenue Card */}
            <div className="bg-gradient-to-br from-white to-green-50 border-2 border-green-200 p-6 rounded-2xl shadow-xl flex items-center justify-between relative overflow-hidden group hover:scale-105 transition-all duration-300">
               <div className="absolute right-0 top-0 w-24 h-full bg-gradient-to-l from-green-100/80 to-transparent"></div>
               <div className="absolute -top-4 -right-4 w-16 h-16 bg-green-200 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative z-10">
                <p className="text-xs font-bold text-green-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.51-1.31c-.562-.649-1.413-1.076-2.353-1.253V5z" clipRule="evenodd"/>
                  </svg>
                  Today's Revenue
                </p>
                <p className="text-3xl font-black text-green-800">₹{stats.revenue.toLocaleString('en-IN')}</p>
                <p className="text-xs text-green-600 font-semibold mt-1">Karur Operations</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-xl text-white relative z-10 shadow-lg group-hover:scale-110 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>

            {/* Karur Quick Stats */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-lg">
              <h3 className="font-bold text-slate-800 mb-3 text-sm uppercase tracking-wide">Karur City Stats</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{LOCATIONS.length}</div>
                  <div className="text-xs text-blue-500 uppercase tracking-wide">Locations</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {LOCATIONS.reduce((sum, loc) => sum + loc.totalSpots, 0)}
                  </div>
                  <div className="text-xs text-orange-500 uppercase tracking-wide">Total Spots</div>
                </div>
              </div>
            </div>

            {/* Quick Parking Overview */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Quick Booking</h3>
                <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full font-semibold">
                  {stats.available} Available
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-600">📍 {currentLocation.name}</span>
                  <span className="font-semibold text-green-600">₹{currentLocation.hourlyRate}/hr</span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>Available Spots:</span>
                  <span className="font-semibold">{stats.available}/{stats.total}</span>
                </div>
                <button 
                  onClick={() => setShowMapView(true)}
                  className="w-full mt-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 13l-6-3" />
                  </svg>
                  View on Map
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-[400px]">
               <AIConsultant 
                 spots={currentSpots} 
                 onRecommendation={handleAIRecommendation} 
                 currentLocationName={currentLocation.name}
               />
            </div>
          </div>

        </div>
      </main>

      {/* Booking Modal */}
      <BookingModal 
        spot={selectedSpot} 
        location={currentLocation}
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onConfirm={handleTransactionComplete} 
      />

      {/* Payment History Slide-over */}
      <PaymentHistory 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={paymentHistory}
        locations={LOCATIONS}
      />
      
      {/* Enhanced Footer */}
      <footer className="bg-gradient-to-r from-slate-800 via-blue-900 to-slate-800 text-white border-t border-blue-800 mt-auto">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {/* Company Info */}
             <div className="text-center md:text-left">
               <div className="flex items-center gap-3 justify-center md:justify-start mb-3">
                 <div className="w-10 h-10 bg-gradient-to-tr from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center">
                   <span className="text-white font-black text-lg">S</span>
                 </div>
                 <div>
                   <h3 className="font-bold text-lg">SmartPark Karur</h3>
                   <p className="text-xs text-blue-300">Tamil Nadu's Smart Solution</p>
                 </div>
               </div>
               <p className="text-sm text-slate-300 mb-2">
                 © 2024 SmartPark India Pvt Ltd.
               </p>
               <p className="text-xs text-slate-400">
                 Made with ❤️ in Tamil Nadu, India
               </p>
             </div>
             
             {/* Karur Locations */}
             <div className="text-center">
               <h4 className="font-bold text-sm text-orange-400 uppercase tracking-wide mb-3">Karur Locations</h4>
               <div className="space-y-1 text-xs text-slate-300">
                 <p>🚌 Bus Stand • 🚂 Railway Station</p>
                 <p>🏛️ Temple Complex • 🏢 Collectorate</p>
                 <p>🛒 VOC Market • 🏥 Medical College</p>
                 <p>🏪 Texvalley • 🌊 River Park</p>
               </div>
             </div>
             
             {/* Contact & Links */}
             <div className="text-center md:text-right">
               <h4 className="font-bold text-sm text-blue-400 uppercase tracking-wide mb-3">Quick Links</h4>
               <div className="flex flex-wrap gap-4 justify-center md:justify-end">
                 <a href="#" className="text-slate-300 hover:text-orange-400 transition-colors text-sm hover:underline">Terms</a>
                 <a href="#" className="text-slate-300 hover:text-orange-400 transition-colors text-sm hover:underline">Privacy</a>
                 <a href="#" className="text-slate-300 hover:text-orange-400 transition-colors text-sm hover:underline">Support</a>
                 <a href="#" className="text-slate-300 hover:text-orange-400 transition-colors text-sm hover:underline">Contact</a>
               </div>
               <div className="mt-4 pt-4 border-t border-slate-600">
                 <p className="text-xs text-slate-400">
                   📍 Serving Karur District, Tamil Nadu
                 </p>
                 <p className="text-xs text-blue-300 font-mono">
                   v2.0.0 • தமிழ்நாடு
                 </p>
               </div>
             </div>
          </div>
        </div>
      </footer>

      {/* Navigation Modal */}
      <NavigationModal 
        destination={currentLocation}
        isOpen={showNavigation}
        onClose={() => setShowNavigation(false)}
      />
    </div>
  );
};

export default App;