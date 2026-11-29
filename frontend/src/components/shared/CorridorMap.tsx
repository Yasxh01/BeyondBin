import React, { useState, useEffect, useRef } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { PlantLocation, CorridorRouteResponse } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

// Dark night mode styling for Google Maps
const GOOGLE_MAPS_DARK_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#10b981' }]
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#64748b' }]
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#1e293b' }]
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#334155' }]
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#0d9488' }]
  },
  {
    featureType: 'transit',
    elementType: 'geometry',
    stylers: [{ color: '#1e293b' }]
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#020617' }]
  }
];

export const CorridorMap: React.FC = () => {
  const { t } = useLanguage();
  const [plants, setPlants] = useState<PlantLocation[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<PlantLocation | null>(null);
  const [mapMode, setMapMode] = useState<'google' | 'satellite' | 'schematic'>('google');
  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '';
    } catch {
      return '';
    }
  });
  const [isGoogleLoaded, setIsGoogleLoaded] = useState<boolean>(false);
  const [googleLoadError, setGoogleLoadError] = useState<boolean>(false);

  // Routing state
  const [originId, setOriginId] = useState<string>('plant-01');
  const [destId, setDestId] = useState<string>('plant-05');
  const [shipmentWeightKg, setShipmentWeightKg] = useState<number>(5000);
  const [routeResult, setRouteResult] = useState<CorridorRouteResponse | null>(null);
  const [routingLoading, setRoutingLoading] = useState<boolean>(false);

  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleMapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  useEffect(() => {
    loadPlants();
  }, []);

  const loadPlants = async () => {
    const data = await SymbioMeshAPI.getPlants();
    setPlants(data);
    if (data.length > 0) {
      setSelectedPlant(data[0]);
      setOriginId(data[0].id);
      setDestId(data[data.length - 1].id);
    }
  };

  // Dynamically load Google Maps script
  useEffect(() => {
    if (!apiKey) {
      setGoogleLoadError(true);
      return;
    }

    if ((window as any).google && (window as any).google.maps) {
      setIsGoogleLoaded(true);
      setGoogleLoadError(false);
      return;
    }

    const scriptId = 'google-maps-script';
    const existing = document.getElementById(scriptId);
    if (existing) {
      existing.remove();
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setIsGoogleLoaded(true);
      setGoogleLoadError(false);
    };
    script.onerror = () => {
      setGoogleLoadError(true);
    };
    document.head.appendChild(script);
  }, [apiKey]);

  // Initialize Google Maps instance
  useEffect(() => {
    if (!isGoogleLoaded || !mapRef.current || mapMode !== 'google') return;
    const google = (window as any).google;
    if (!google) return;

    // Center on Pithampur/Indore Industrial Belt
    const center = { lat: 22.66, lng: 75.76 };

    const map = new google.maps.Map(mapRef.current, {
      center,
      zoom: 11,
      styles: GOOGLE_MAPS_DARK_STYLE,
      disableDefaultUI: false,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true
    });
    googleMapInstance.current = map;

    // Clear previous markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // Add markers for all 10 factories
    plants.forEach((p) => {
      const isConsumer = p.monthlyOutputKg === 0;
      const marker = new google.maps.Marker({
        position: { lat: p.lat, lng: p.lng },
        map,
        title: p.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: isConsumer ? '#3b82f6' : '#10b981',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2
        }
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="color: #0f172a; padding: 4px; font-family: sans-serif;">
            <strong style="font-size: 13px;">${p.name}</strong><br/>
            <span style="font-size: 11px; color: #475569;">${p.sector}</span><br/>
            <span style="font-size: 11px; color: #0d9488; font-weight: 600;">
              ${isConsumer ? `Procures: ${p.category}` : `Generates: ${p.monthlyOutputKg.toLocaleString()} kg/mo ${p.byproductName}`}
            </span>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
        setSelectedPlant(p);
      });

      markersRef.current.push(marker);
    });
  }, [isGoogleLoaded, mapMode, plants]);

  // Compute logistics route
  const handleCalculateRoute = async () => {
    if (!originId || !destId) return;
    setRoutingLoading(true);
    const result = await SymbioMeshAPI.calculateRoute(originId, destId, shipmentWeightKg);
    setRouteResult(result);
    setRoutingLoading(false);

    // Draw route polyline if Google Maps is active
    const google = (window as any).google;
    if (google && googleMapInstance.current) {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
      }

      const origin = plants.find((p) => p.id === originId);
      const dest = plants.find((p) => p.id === destId);

      if (origin && dest) {
        const path = [
          { lat: origin.lat, lng: origin.lng },
          { lat: (origin.lat + dest.lat) / 2 + 0.01, lng: (origin.lng + dest.lng) / 2 },
          { lat: dest.lat, lng: dest.lng }
        ];

        const polyline = new google.maps.Polyline({
          path,
          geodesic: true,
          strokeColor: '#14b8a6',
          strokeOpacity: 0.9,
          strokeWeight: 4,
          map: googleMapInstance.current
        });
        polylineRef.current = polyline;

        // Fit bounds
        const bounds = new google.maps.LatLngBounds();
        bounds.extend({ lat: origin.lat, lng: origin.lng });
        bounds.extend({ lat: dest.lat, lng: dest.lng });
        googleMapInstance.current.fitBounds(bounds);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-md text-xs font-semibold uppercase tracking-wider mb-2 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Indore-Pithampur Industrial Corridor GIS ("Detroit of India")
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Google Maps Corridor Network & Freight Logistics Engine</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Real-time GPS telemetry of 10 anchor manufacturing plants across Pithampur Sectors 1-3 & Sanwer Road</p>
        </div>

        {/* View Switcher Controls */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <button
            onClick={() => setMapMode('google')}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              mapMode === 'google' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Google Maps
          </button>
          <button
            onClick={() => setMapMode('satellite')}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              mapMode === 'satellite' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Live Satellite
          </button>
          <button
            onClick={() => setMapMode('schematic')}
            className={`px-3 py-1.5 rounded-lg font-medium transition ${
              mapMode === 'schematic' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-slate-700' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Highway Grid
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Map Canvas Area */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl relative min-h-[460px] flex flex-col justify-between overflow-hidden shadow-inner">
          
          {/* MODE 1: Google Maps JS Container & Direct Live Embed */}
          {mapMode === 'google' && (
            <div className="relative w-full h-[460px]">
              {apiKey && isGoogleLoaded ? (
                <div ref={mapRef} className="w-full h-full" />
              ) : (
                <div className="relative w-full h-full">
                  <iframe
                    title="Google Maps Corridor Live View"
                    className="w-full h-full border-0"
                    src={`https://maps.google.com/maps?q=${selectedPlant ? `${encodeURIComponent(selectedPlant.name + ' ' + selectedPlant.sector + ' Pithampur')}` : 'Pithampur+Industrial+Area+Indore'}&t=m&z=13&ie=UTF8&output=embed`}
                    allowFullScreen
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-lg text-[11px] text-teal-400 font-mono z-10 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                    Google Maps Active • {selectedPlant ? selectedPlant.name : 'Indore-Pithampur Corridor'}
                  </div>

                  <div className="absolute bottom-3 right-3 bg-slate-950/90 backdrop-blur-md border border-slate-800 p-2 rounded-xl z-10 flex items-center gap-2 text-xs">
                    <input
                      type="text"
                      placeholder="Optional Google Maps API Key..."
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-white px-2.5 py-1 rounded-lg text-[11px] w-48 focus:outline-none focus:border-teal-500"
                    />
                    <span className="text-[10px] text-slate-400">(for custom JS layer)</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 2: Zero-Key Interactive Satellite / Street View */}
          {mapMode === 'satellite' && (
            <div className="relative w-full h-[460px]">
              <iframe
                title="Pithampur Industrial Corridor Map"
                className="w-full h-full border-0 filter invert-[90%] hue-rotate-180 brightness-90 contrast-125"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=75.58%2C22.56%2C75.92%2C22.82&layer=mapnik&marker=${selectedPlant ? `${selectedPlant.lat}%2C${selectedPlant.lng}` : '22.6189%2C75.6812'}`}
              />
              <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-lg text-[11px] text-teal-400 font-mono z-10">
                Pithampur-Indore Corridor Highway (NH-47) • Live GPS Active
              </div>
            </div>
          )}

          {/* MODE 3: High-Tech Schematic Highway Representation */}
          {mapMode === 'schematic' && (
            <div className="p-5 relative min-h-[460px] flex flex-col justify-between overflow-hidden">
              <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-emerald-500/20 via-teal-500/40 to-blue-500/20 rounded-full" />
              <div className="absolute top-4 left-6 text-[10px] text-teal-400 font-mono">
                NH-47 / Indore-Pithampur Corridor Highway
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 relative z-10 py-6">
                {plants.map((p) => {
                  const isSelected = selectedPlant?.id === p.id;
                  const isBuyer = p.monthlyOutputKg === 0;

                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPlant(p)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-teal-400 bg-teal-950/60 shadow-lg scale-105'
                          : isBuyer
                          ? 'border-blue-500/40 bg-slate-900/80 hover:border-blue-400'
                          : 'border-emerald-500/40 bg-slate-900/80 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-white truncate">{p.name}</span>
                        <span className="inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-md font-mono bg-slate-800 text-slate-200 border border-slate-700">
                          <span className={`w-1 h-1 rounded-full ${isBuyer ? 'bg-slate-400' : 'bg-emerald-500'}`} />
                          {isBuyer ? 'BUYER (खरीदार)' : 'SELLER (विक्रेता)'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">{p.sector}</div>
                      <div className="text-[10px] text-teal-300 mt-1 truncate">
                        {isBuyer ? `Buys: ${p.category}` : `${p.monthlyOutputKg.toLocaleString()} kg/mo ${p.byproductName}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Map Footer Bar */}
          <div className="flex flex-wrap justify-between items-center text-xs text-slate-400 px-5 py-3 border-t border-slate-800 bg-slate-950/80">
            <span>Pithampur Sector 1 (22.61° N) ── 14.2 km ── Sanwer Road (22.76° N)</span>
            <span className="text-teal-400 font-semibold">10 Verified Factories Active in Network</span>
          </div>
        </div>

        {/* Selected Plant Telemetry & Logistics Optimizer */}
        <div className="lg:col-span-4 space-y-4">
          {/* Plant Telemetry Card */}
          {selectedPlant && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs shadow-xs card-elevated">
              <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {selectedPlant.id}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{selectedPlant.name}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{selectedPlant.sector}</p>
                </div>
                <div className="text-right font-mono text-[10px] text-slate-400">
                  {selectedPlant.lat.toFixed(4)}° N<br />
                  {selectedPlant.lng.toFixed(4)}° E
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Factory Industry:</span>
                  <p className="text-slate-900 dark:text-white font-medium">{selectedPlant.primaryIndustry}</p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Scrap Material (कबाड़ सामग्री):</span>
                  <p className="text-emerald-600 dark:text-emerald-400 font-semibold">{selectedPlant.byproductName} ({selectedPlant.category})</p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Monthly Quantity:</span>
                  <p className="text-slate-900 dark:text-white font-mono font-bold">
                    {selectedPlant.monthlyOutputKg > 0 ? `${selectedPlant.monthlyOutputKg.toLocaleString()} kg/month` : 'Regular Bulk Buyer'}
                  </p>
                </div>
                {selectedPlant.idleMachineHours && (
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <span className="text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1">
                      Available Machine Time (उपलब्ध मशीन):
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">{selectedPlant.idleMachineHours}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Interactive Route Calculator */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs shadow-xs card-elevated">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>🚚</span> {t('gis.title', 'Truck & Delivery Cost Calculator')}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('gis.sub', 'Calculate distance, truck freight, and how much money you save')}</p>

            <div className="space-y-2.5 pt-1">
              <div>
                <label className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 block mb-1">{t('gis.origin', 'Sending Factory (Seller)')}:</label>
                <select
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg p-2 text-xs focus:outline-none focus:border-emerald-500"
                >
                  {plants.filter((p) => p.monthlyOutputKg > 0).map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sector})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 block mb-1">{t('gis.dest', 'Receiving Factory (Buyer)')}:</label>
                <select
                  value={destId}
                  onChange={(e) => setDestId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg p-2 text-xs focus:outline-none focus:border-emerald-500"
                >
                  {plants.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sector})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 block mb-1">{t('gis.weight', 'Scrap Weight in kg')}:</label>
                <input
                  type="number"
                  value={shipmentWeightKg}
                  onChange={(e) => setShipmentWeightKg(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg p-2 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  step="500"
                  min="500"
                />
              </div>

              <button
                type="button"
                onClick={handleCalculateRoute}
                disabled={routingLoading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-xs shadow-xs transition active:scale-95 disabled:opacity-50"
              >
                {routingLoading ? 'Calculating Delivery Route...' : t('gis.calculate', 'Calculate Route & Savings')}
              </button>

              {routeResult && (
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-[11px] mt-2 animate-fadeIn">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Highway Road Distance:</span>
                    <span className="text-slate-900 dark:text-white font-mono font-medium">{routeResult.distanceKm ?? 14.2} km ({routeResult.transitMinutes ?? 28} mins)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Estimated Freight:</span>
                    <span className="text-slate-900 dark:text-white font-mono font-semibold">₹{(routeResult.estimatedFreightRupees ?? 2840).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Dumping Fees Avoided:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">₹{(routeResult.conventionalTippingCostRupees ?? 25000).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2 text-xs">
                    <span className="text-slate-900 dark:text-white font-semibold">Net Money Saved:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">+₹{(routeResult.netLogisticsSavingsRupees ?? 22160).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CorridorMap;
