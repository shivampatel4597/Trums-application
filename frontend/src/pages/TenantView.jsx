import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import BillRepository from '../repositories/BillRepository';
import RoomRepository from '../repositories/RoomRepository';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import {
  DollarSign, Activity, FileText, CheckCircle2, AlertCircle,
  Camera, Calendar, Compass, ShieldAlert, LogOut, Receipt, ArrowDownToLine
} from 'lucide-react';

const TenantView = () => {
  const { logout, user } = useAuth();

  // Data States
  const [room, setRoom] = useState(null);
  const [currentBill, setCurrentBill] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedBillDetails, setSelectedBillDetails] = useState(null);

  // Proof Image Modal state
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);

  const fetchTenantData = async () => {
    // 1. Double check that the user context and the ID exist safely
    if (!user || (!user.assignedRoomId && !user._id)) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // 2. Safe Extraction: Extract the ID explicitly. 
      // If it's an object, check for an internal id/string property, or convert it straight to a string text.
      const roomId = typeof user.assignedRoomId === 'object'
        ? (user.assignedRoomId._id || user.assignedRoomId.id || JSON.parse(JSON.stringify(user.assignedRoomId)))
        : user.assignedRoomId.toString();

      console.log("Clean Room ID for API Call:", roomId); // Should now print a clean hex string 

      // Get Room Details
      const roomDetails = await RoomRepository.getRoom(roomId);
      setRoom(roomDetails);

      // Get latest bill
      const latest = await BillRepository.getRoomLatestBill(roomId);
      setCurrentBill(latest);

      // Get ledger history
      const history = await BillRepository.getRoomLedger(roomId);
      setLedger(history);
    } catch (error) {
      console.error(error);
      setMessage({ type: 'danger', text: 'Error fetching account summary details.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantData();
  }, [user]);

  // Calculated utilities details
  const consumedUnits = currentBill ? (currentBill.currentReading - currentBill.previousReading) : 0;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-10">

      {/* Glow background objects */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-60 h-60 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-slate-900 bg-white backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* <Landmark className="text-indigo-500" size={24} /> */}
            <h1 className="text-xl font-black tracking-tight text-gray-900">TRUMS</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-gray-500 font-medium">Hello, <span className="text-gray-800 font-bold">{user?.name}</span></span>
            <button
              onClick={logout}
              className="text-gray-500 hover:text-rose-400 p-1.5 hover:bg-white rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
            >
              <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Content wrapper */}
      <main className="max-w-4xl mx-auto px-4 pt-6 sm:pt-8 z-10 relative">

        {message.text && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-400 text-sm">
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
            <svg className="animate-spin h-8 w-8 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm">Retrieving personal account data...</span>
          </div>
        ) : !user?.assignedRoomId ? (
          /* Vacant/No Assignment State */
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center max-w-md mx-auto my-12 shadow-xl">
            <Compass size={48} className="text-indigo-400 mx-auto mb-4 animate-bounce" />
            <h2 className="text-lg font-bold text-gray-800">No Room Assigned</h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-2 leading-relaxed">
              Your profile is registered, but you have not been linked to a rental room. Please ask the property landlord to link your account to a room.
            </p>
          </div>
        ) : (
          /* Active Account View */
          <div className="space-y-8">

            {/* Account Metadata Row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  {user?.profileImageUrl ? (
                    <img src={user.profileImageUrl} alt="Profile" className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-sm" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center border-4 border-white shadow-sm text-indigo-500 font-bold text-xl">
                      {user?.name?.charAt(0)}
                    </div>
                  )}
                  <h1 className="text-xl sm:text-2xl font-black text-gray-900">Room {room?.roomNumber} Overview</h1>
                </div>
                <p className="text-gray-400 text-xs mt-1">Tenant: <span className="text-gray-700 font-semibold">{user?.name}</span></p>
              </div>
              <div className="p-3 bg-white border border-gray-200 rounded-2xl text-xs flex items-center gap-2">
                <Calendar size={14} className="text-indigo-400" />
                <span className="font-semibold text-gray-700">Base Rent: ₹{room?.baseRent}/mo</span>
              </div>
            </div>

            {/* Current Dues Summary Card */}
            {currentBill ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden">
                {/* Glow bar based on status */}
                <div className={`absolute top-0 left-0 right-0 h-[4px] ${currentBill.rentStatus === 'Paid' && currentBill.utilityStatus === 'Paid' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`} />

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

                  {/* Total and Status */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                      Statement Month: {currentBill.billingMonth}
                    </span>
                    <div className="pt-2">
                      <p className="text-xs text-gray-500 font-semibold">Remaining Balance</p>
                      <p className="text-4xl sm:text-5xl font-black text-indigo-400 mt-1">
                        ₹{((currentBill.rentStatus !== 'Paid' ? currentBill.baseRent : 0) + (currentBill.utilityStatus !== 'Paid' ? currentBill.electricityBill : 0)).toFixed(2)}
                      </p>
                    </div>

                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center text-gray-400 italic text-sm">
                No billing statements generated for this room yet.
              </div>
            )}

                {/* Historical Ledger Card */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <FileText size={18} className="text-indigo-400" /> Historical Billing Ledger
                  </h2>

                  <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-white border-b border-gray-200 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            <th className="px-5 py-4">Billing Month</th>
                            <th className="px-5 py-4">Meter Consumption</th>
                            <th className="px-5 py-4">Rent + Utility</th>
                            <th className="px-5 py-4">Total Bill</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50 text-xs sm:text-sm">
                          {ledger.map(item => (
                            <tr key={item._id} className="hover:bg-white/10 transition-colors">
                              <td className="px-5 py-4 font-bold text-gray-700">
                                {item.billingMonth}
                              </td>
                              <td className="px-5 py-4 text-xs text-gray-500">
                                {item.currentReading - item.previousReading} kWh <span className="text-[10px] text-gray-400">({item.previousReading} to {item.currentReading})</span>
                              </td>
                              <td className="px-5 py-4 text-xs text-gray-500">
                                ₹{item.baseRent} + ₹{item.electricityBill}
                              </td>
                              <td className="px-5 py-4 font-bold text-gray-800">
                                ₹{item.totalDue.toFixed(2)}
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex flex-col gap-1 items-start">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.rentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                    Rent: {item.rentStatus || 'Pending'}
                                  </span>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.utilityStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                    Utility: {item.utilityStatus || 'Pending'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-right">
                                <button
                                  onClick={() => {
                                    setSelectedBillDetails(item);
                                    setIsDetailsModalOpen(true);
                                  }}
                                  className="p-1.5 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors inline-flex"
                                  title="View Details"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                          {ledger.length === 0 && (
                            <tr>
                              <td colSpan="6" className="px-5 py-8 text-center text-gray-400 italic text-xs">
                                No billing statement records available.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* VIEW DETAILS MODAL */}
                <Modal isOpen={isDetailsModalOpen} onClose={() => setIsDetailsModalOpen(false)} title="Bill Details">
                  {selectedBillDetails && (
                    <div className="space-y-4">
                      <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 space-y-3">
                        <div className="flex justify-between font-bold border-b border-gray-200 pb-2">
                          <span>Billing Month:</span>
                          <span>{selectedBillDetails.billingMonth}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Base Rent:</span>
                          <span>₹{selectedBillDetails.baseRent.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Electricity Reading:</span>
                          <span>{selectedBillDetails.previousReading} to {selectedBillDetails.currentReading}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Electricity Consumed:</span>
                          <span>{selectedBillDetails.currentReading - selectedBillDetails.previousReading} kWh</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Electricity Rate:</span>
                          <span>₹{selectedBillDetails.electricityRate}/kWh</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Electricity Charge:</span>
                          <span>₹{selectedBillDetails.electricityBill.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-gray-200 font-bold text-indigo-600">
                          <span>Total Bill Amount:</span>
                          <span>₹{selectedBillDetails.totalDue.toFixed(2)}</span>
                        </div>
                      </div>

                      {selectedBillDetails.cloudinaryImageUrl && (
                        <div className="mt-4">
                          <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Meter Proof Image</p>
                          <img src={selectedBillDetails.cloudinaryImageUrl} alt="Meter Proof" className="w-full rounded-lg border border-gray-200" />
                        </div>
                      )}
                    </div>
                  )}
                </Modal>

                {/* Proof Modal */}
                {currentBill && (
                  <Modal
                    isOpen={isProofModalOpen}
                    onClose={() => setIsProofModalOpen(false)}
                    title={`${currentBill.billingMonth} Meter Reading Proof`}
                  >
                    <div className="flex flex-col items-center justify-center gap-4 text-center">
                      <div className="border border-gray-200 rounded-xl overflow-hidden bg-black max-w-full">
                        <img
                          src={currentBill.cloudinaryImageUrl}
                          alt="Physical Meter Reading"
                          className="max-w-full max-h-[60vh] object-contain"
                        />
                      </div>
                      <div className="text-xs text-gray-500 space-y-1">
                        <p>Calculated Consumption: <span className="font-bold text-indigo-400">{consumedUnits} units (kWh)</span></p>
                        <p className="text-[10px] text-slate-600">Verification image pulled directly from Cloudinary storage.</p>
                      </div>
                      <Button onClick={() => setIsProofModalOpen(false)} variant="secondary" className="w-full">
                        Done
                      </Button>
                    </div>
                  </Modal>
                )}

              </div>
            )}

          </main>
    </div>
  );
};

export default TenantView;
