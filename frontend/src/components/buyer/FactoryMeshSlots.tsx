import React, { useState, useEffect } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { MachineSlot, ByproductCategory, MachineSlotBookingResponse } from '../../types';
import { CheckCircle2, Clock, Wrench } from 'lucide-react';

export const FactoryMeshSlots: React.FC = () => {
  const [slots, setSlots] = useState<MachineSlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedSlot, setSelectedSlot] = useState<MachineSlot | null>(null);
  const [bookingPlantName, setBookingPlantName] = useState<string>('Indore Precision Foundries Ltd');
  const [category, setCategory] = useState<ByproductCategory>('ALUMINUM_SWARF');
  const [tonnageKg, setTonnageKg] = useState<number>(2400);
  const [hours, setHours] = useState<number>(2);
  const [confirmedBooking, setConfirmedBooking] = useState<MachineSlotBookingResponse | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    loadSlots();
  }, []);

  const loadSlots = async () => {
    setLoading(true);
    const data = await SymbioMeshAPI.getMachineSlots();
    setSlots(data);
    setLoading(false);
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setSubmitting(true);
    const res = await SymbioMeshAPI.bookMachineSlot({
      slotId: selectedSlot.id,
      bookingPlantName,
      byproductCategory: category,
      tonnageToProcessKg: tonnageKg,
      hoursRequested: hours
    });
    setConfirmedBooking(res);
    setSubmitting(false);

    // Update slot status locally
    setSlots((prev) =>
      prev.map((s) => (s.id === selectedSlot.id ? { ...s, status: 'BOOKED' as const } : s))
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner - Clean Minimal Swiss Style */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs card-elevated">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md text-[11px] font-semibold tracking-tight shadow-xs mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Rent Nearby Factory Machines (मशीन किराए पर लें)
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Rent Furnaces, Shredders & Crushers by the Hour</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl mt-1">
              Shred, clean, or melt scrap before selling it to get 2x to 5x higher market prices. Rent idle machines from nearby Pithampur factories during their off-hours.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-mono">
              Pithampur Industrial Hub • NH-47
            </span>
          </div>
        </div>
      </div>

      {/* Machine Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {slots.map((slot) => {
          const isBooked = slot.status === 'BOOKED';
          return (
            <div
              key={slot.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 ${
                isBooked
                  ? 'border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-950/40 opacity-60'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500/40 hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-700">
                    {slot.id}
                  </span>
                  <span
                    className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded font-semibold border ${
                      isBooked 
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isBooked ? 'bg-slate-400' : 'bg-emerald-500'}`} />
                    {isBooked ? 'BOOKED' : 'AVAILABLE'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{slot.machineType}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">{slot.plantName}</p>
                <p className="text-[11px] text-slate-400">{slot.sector}</p>

                <div className="my-4 space-y-1.5 p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Time Window:</span>
                    <span className="font-medium text-slate-900 dark:text-white">{slot.idleTimeWindow}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Processing Rate:</span>
                    <span>{slot.capacityKgPerHour.toLocaleString()} kg/hr</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Hourly Rate:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">₹{slot.hourlyRateRupees.toLocaleString()}/hr</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={isBooked}
                onClick={() => {
                  setSelectedSlot(slot);
                  setConfirmedBooking(null);
                }}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95 ${
                  isBooked
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20 hover:shadow-md'
                }`}
              >
                <span>{isBooked ? 'Slot Reserved' : 'Book Machine Capacity →'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Booking Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden p-6 relative">
            <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {selectedSlot.id} • {selectedSlot.sector}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{selectedSlot.machineType}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Host Facility: {selectedSlot.plantName}</p>
              </div>
              <button
                onClick={() => setSelectedSlot(null)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white text-xl font-bold"
              >
                ✕
              </button>
            </div>

            {confirmedBooking ? (
              <div className="my-6 p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 text-xs shadow-xs">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" /> Machine Slot Reserved Successfully!
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg font-mono text-slate-700 dark:text-slate-300 space-y-1 border border-slate-200 dark:border-slate-800">
                  <div><strong>Booking Code:</strong> <span className="text-emerald-600 dark:text-emerald-400 font-bold">{confirmedBooking.bookingCode}</span></div>
                  <div><strong>Client:</strong> {confirmedBooking.clientPlantName}</div>
                  <div><strong>Duration:</strong> {confirmedBooking.hoursBooked} Hours</div>
                  <div><strong>Total Payout:</strong> ₹{confirmedBooking.totalCostRupees.toLocaleString()}</div>
                  <div><strong>Status:</strong> {confirmedBooking.status}</div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Present this verified booking code at the security weighbridge of {selectedSlot.plantName}.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedSlot(null)}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold text-xs shadow-sm transition"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleBook} className="my-4 space-y-3.5 text-xs">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Your Plant / Client Name:</label>
                  <input
                    type="text"
                    value={bookingPlantName}
                    onChange={(e) => setBookingPlantName(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-600 dark:text-slate-400 block mb-1">Material to Process (सामग्री):</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ByproductCategory)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="ALUMINUM_SWARF">Aluminum Swarf (एल्युमिनियम)</option>
                      <option value="TEXTILE_OFFCUTS">Textile Offcuts (कतरन)</option>
                      <option value="FOUNDRY_SAND">Foundry Sand (रेत)</option>
                      <option value="WOOD_RESIDUE">Wood Residue (बुरादा)</option>
                      <option value="SPENT_SOLVENT">Spent Solvent (सॉल्वेंट)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-600 dark:text-slate-400 block mb-1">Total Weight to Process (kg):</label>
                    <input
                      type="number"
                      value={tonnageKg}
                      onChange={(e) => setTonnageKg(Number(e.target.value))}
                      required
                      min="100"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400 mb-1">
                    <span>Hours Requested:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{hours} Hours</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="8"
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>1 hr</span>
                    <span>4 hrs</span>
                    <span>8 hrs</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Total Machinery Fee:</span>
                    <p className="text-[10px] text-slate-400">₹{selectedSlot.hourlyRateRupees}/hr × {hours} hrs</p>
                  </div>
                  <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{(selectedSlot.hourlyRateRupees * hours).toLocaleString()}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSlot(null)}
                    className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium text-xs transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold text-xs shadow-sm transition disabled:opacity-50 active:scale-95"
                  >
                    {submitting ? 'Reserving...' : 'Confirm Reservation →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FactoryMeshSlots;
