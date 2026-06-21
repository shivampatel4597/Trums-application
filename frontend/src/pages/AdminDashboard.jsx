import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import RoomRepository from '../repositories/RoomRepository';
import BillRepository from '../repositories/BillRepository';
import AuthRepository from '../repositories/AuthRepository';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import { 
  Home, Users, FileText, Settings, LogOut, Plus, Trash2, Edit2, 
  UserPlus, Link, Unlink, Camera, Check, Clock, ShieldAlert,
  ArrowRight, Landmark, DollarSign, Activity, FileCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('rooms'); // 'rooms', 'tenants', 'billing', 'settings'
  
  // Data States
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Settings state (Stored locally for configuration)
  const [globalElectricRate, setGlobalElectricRate] = useState(() => {
    return localStorage.getItem('trums_electric_rate') || '0.15';
  });

  // Modal control & Form state
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [roomForm, setRoomForm] = useState({ roomNumber: '', baseRent: '' });

  const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
  const [tenantForm, setTenantForm] = useState({ name: '', email: '', password: '', phone: '', profileImageUrl: '' });

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignForm, setAssignForm] = useState({ roomId: '', tenantId: '' });

  const [isEditRoomModalOpen, setIsEditRoomModalOpen] = useState(false);
  const [editRoomForm, setEditRoomForm] = useState({ id: '', roomNumber: '', baseRent: '' });

  const [isEditTenantModalOpen, setIsEditTenantModalOpen] = useState(false);
  const [editTenantForm, setEditTenantForm] = useState({ id: '', name: '', email: '', phone: '', profileImageUrl: '' });

  const [billingFilter, setBillingFilter] = useState({ roomId: '', month: '' });


  
  const [isEditBillModalOpen, setIsEditBillModalOpen] = useState(false);
  const [editBillForm, setEditBillForm] = useState({
    id: '',
    billingMonth: '',
    previousReading: '',
    currentReading: '',
    electricityRate: ''
  });

  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [billForm, setBillForm] = useState({
    roomId: '',
    billingMonth: new Date().toISOString().slice(0,10),
    previousReading: '0',
    currentReading: '',
    electricityRate: globalElectricRate,
    meterImage: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Cloudinary image preview modal for tenant view verification
  const [isPreviewImageModalOpen, setIsPreviewImageModalOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState('');

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const fetchedRooms = await RoomRepository.getRooms();
      const fetchedTenants = await AuthRepository.getTenants();
      const fetchedBills = await BillRepository.getBills();
      
      setRooms(fetchedRooms);
      setTenants(fetchedTenants);
      setBills(fetchedBills);
    } catch (error) {
      console.error(error);
      showMsg('danger', 'Failed to retrieve system data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  // --- ROOM HANDLERS ---
  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await RoomRepository.createRoom({
        roomNumber: roomForm.roomNumber,
        baseRent: Number(roomForm.baseRent)
      });
      showMsg('success', `Room ${roomForm.roomNumber} created successfully.`);
      setIsRoomModalOpen(false);
      setRoomForm({ roomNumber: '', baseRent: '' });
      fetchData();
    } catch (error) {
      showMsg('danger', error.response?.data?.message || 'Error creating room.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;
    try {
      await RoomRepository.deleteRoom(id);
      showMsg('success', 'Room deleted successfully.');
      fetchData();
    } catch (error) {
      showMsg('danger', error.response?.data?.message || 'Error deleting room.');
    }
  };

  
  const handleEditRoomSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await RoomRepository.updateRoom(editRoomForm.id, {
        roomNumber: editRoomForm.roomNumber,
        baseRent: Number(editRoomForm.baseRent)
      });
      showMsg('success', 'Room updated successfully.');
      setIsEditRoomModalOpen(false);
      fetchData();
    } catch (error) {
      showMsg('danger', error?.response?.data?.message || 'Error updating room.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditTenantSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await AuthRepository.updateTenant(editTenantForm.id, {
        name: editTenantForm.name,
        email: editTenantForm.email,
        phone: editTenantForm.phone,
        profileImageUrl: editTenantForm.profileImageUrl
      });
      showMsg('success', 'Tenant updated successfully.');
      setIsEditTenantModalOpen(false);
      fetchData();
    } catch (error) {
      showMsg('danger', error?.response?.data?.message || 'Error updating tenant.');
    } finally {
      setActionLoading(false);
    }
  };

  // --- TENANT HANDLERS ---
  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await AuthRepository.createTenant(tenantForm);
      showMsg('success', `Tenant account created for ${tenantForm.name}.`);
      setIsTenantModalOpen(false);
      setTenantForm({ name: '', email: '', password: '', phone: '' });
      fetchData();
    } catch (error) {
      showMsg('danger', error.response?.data?.message || 'Error creating tenant.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTenant = async (id) => {
    if (!window.confirm('Are you sure you want to delete this tenant?')) return;
    try {
      await AuthRepository.deleteTenant(id);
      showMsg('success', 'Tenant account deleted.');
      fetchData();
    } catch (error) {
      showMsg('danger', error.response?.data?.message || 'Error deleting tenant.');
    }
  };

  // --- ASSIGNMENT HANDLERS ---
  const handleAssignTenant = async (e) => {
    e.preventDefault();
    if (!assignForm.roomId || !assignForm.tenantId) {
      showMsg('danger', 'Please select both Room and Tenant.');
      return;
    }
    setActionLoading(true);
    try {
      await RoomRepository.assignTenant(assignForm.roomId, assignForm.tenantId);
      showMsg('success', 'Tenant assigned to room successfully.');
      setIsAssignModalOpen(false);
      setAssignForm({ roomId: '', tenantId: '' });
      fetchData();
    } catch (error) {
      showMsg('danger', error.response?.data?.message || 'Error assigning tenant.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnassignTenant = async (tenantId) => {
    if (!window.confirm('Are you sure you want to unassign this tenant from their room?')) return;
    try {
      await RoomRepository.unassignTenant(tenantId);
      showMsg('success', 'Tenant unassigned from room.');
      fetchData();
    } catch (error) {
      showMsg('danger', error.response?.data?.message || 'Error unassigning tenant.');
    }
  };

  // --- BILLING HANDLERS ---
  const handleBillSelectRoom = (roomId) => {
    const room = rooms.find(r => r._id === roomId);
    if (!room) return;

    // Find the latest bill for this room to populate previous reading
    const roomBills = bills.filter(b => b.roomId?._id === roomId);
    let prevReading = 0;
    if (roomBills.length > 0) {
      // Sort to find newest currentReading
      const sorted = [...roomBills].sort((a, b) => b.currentReading - a.currentReading);
      prevReading = sorted[0].currentReading;
    }

    setBillForm(prev => ({
      ...prev,
      roomId,
      previousReading: prevReading.toString(),
      currentReading: '',
      electricityRate: globalElectricRate
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBillForm(prev => ({ ...prev, meterImage: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateBillSubmit = async (e) => {
    e.preventDefault();
    if (!billForm.roomId) {
      showMsg('danger', 'Please select a room.');
      return;
    }
    if (!billForm.meterImage) {
      showMsg('danger', 'Please capture or upload a meter reading photo.');
      return;
    }

    const cur = Number(billForm.currentReading);
    const prev = Number(billForm.previousReading);
    if (cur < prev) {
      showMsg('danger', 'Current reading cannot be less than previous reading.');
      return;
    }

    setActionLoading(true);
    try {
      const formData = new FormData();
      formData.append('roomId', billForm.roomId);
      formData.append('billingMonth', billForm.billingMonth);
      formData.append('previousReading', billForm.previousReading);
      formData.append('currentReading', billForm.currentReading);
      formData.append('electricityRate', billForm.electricityRate);
      formData.append('meterImage', billForm.meterImage);

      await BillRepository.createBill(formData);
      showMsg('success', 'Monthly bill calculated and posted successfully.');
      setIsBillModalOpen(false);
      setImagePreview(null);
      // Reset form
      setBillForm({
        roomId: '',
        billingMonth: new Date().toISOString().slice(0,7),
        previousReading: '0',
        currentReading: '',
        electricityRate: globalElectricRate,
        meterImage: null
      });
      fetchData();
    } catch (error) {
      showMsg('danger', error.response?.data?.message || 'Error calculating bill.');
    } finally {
      setActionLoading(false);
    }
  };

  
  const handleEditBillSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await BillRepository.updateBill(editBillForm.id, {
        billingMonth: editBillForm.billingMonth,
        previousReading: editBillForm.previousReading,
        currentReading: editBillForm.currentReading,
        electricityRate: editBillForm.electricityRate
      });
      showMsg('success', 'Bill updated successfully.');
      setIsEditBillModalOpen(false);
      fetchData();
    } catch (error) {
      showMsg('danger', error?.response?.data?.message || 'Error updating bill.');
    } finally {
      setActionLoading(false);
    }
  };

  
  const handleDeleteBill = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bill?')) return;
    try {
      await BillRepository.deleteBill(id);
      showMsg('success', 'Bill deleted successfully.');
      fetchData();
    } catch (error) {
      showMsg('danger', error?.response?.data?.message || 'Error deleting bill.');
    }
  };

  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    billId: '',
    roomDeposit: 0,
    baseRent: 0,
    electricityBill: 0,
    rentStatus: 'Pending',
    utilityStatus: 'Pending',
    amountReceived: '',
    payRent: false,
    payUtility: false
  });

  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await BillRepository.recordPayment(paymentForm.billId, {
        amountReceived: Number(paymentForm.amountReceived),
        payRent: paymentForm.payRent,
        payUtility: paymentForm.payUtility
      });
      showMsg('success', 'Payment recorded and balances updated.');
      setIsPaymentModalOpen(false);
      fetchData();
    } catch (error) {
      showMsg('danger', error?.response?.data?.message || 'Error recording payment.');
    } finally {
      setActionLoading(false);
    }
  };


  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('trums_electric_rate', globalElectricRate);
    showMsg('success', `Default electricity rate set to ₹${globalElectricRate}/unit.`);
  };

  // Calculated Stats
  const totalOccupied = rooms.filter(r => r.isOccupied).length;
  const pendingPayments = bills.filter(b => b.paymentStatus === 'Pending');
  const totalPendingDues = pendingPayments.reduce((acc, curr) => acc + curr.totalDue, 0);

  const filteredBills = bills.filter(b => {
    if (billingFilter.roomId && b.roomId?._id !== billingFilter.roomId) return false;
    if (billingFilter.month && b.billingMonth !== billingFilter.month) return false;
    return true;
  });


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row text-gray-900 font-sans">
      
      {/* Sidebar Nav */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col justify-between shrink-0">
        <div>
          {/* Header */}
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-600 rounded-lg text-white">
                <Landmark size={20} />
              </span>
              <div>
                <h1 className="font-extrabold text-sm sm:text-base tracking-wider text-indigo-400">TRUMS</h1>
                <p className="text-[10px] text-gray-400 font-medium">LANDLORD PORTAL</p>
              </div>
            </div>
          </div>

          {/* User badge */}
          <div className="p-4 mx-4 my-3 bg-gray-50/40 rounded-xl border border-gray-200">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Logged in as</p>
            <p className="text-sm font-bold text-gray-700 truncate mt-0.5">{user?.name || 'Landlord Admin'}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{user?.email}</p>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === 'rooms' 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' 
                  : 'text-gray-500 hover:bg-gray-100/40 hover:text-gray-800 border border-transparent'
              }`}
            >
              <Home size={18} /> Rooms & Tenants
            </button>
            
            <button
              onClick={() => setActiveTab('billing')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === 'billing' 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' 
                  : 'text-gray-500 hover:bg-gray-100/40 hover:text-gray-800 border border-transparent'
              }`}
            >
              <FileText size={18} /> Meter Billing
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === 'settings' 
                  ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' 
                  : 'text-gray-500 hover:bg-gray-100/40 hover:text-gray-800 border border-transparent'
              }`}
            >
              <Settings size={18} /> Global Configurations
            </button>
          </nav>
        </div>

        {/* Logout */}
        <div className="p-4 border-t border-gray-200">
          <Button
            onClick={logout}
            variant="ghost"
            className="w-full flex items-center gap-3 justify-start text-rose-400 hover:bg-rose-500/10 rounded-xl"
          >
            <LogOut size={18} /> Logout
          </Button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        
        {/* Status Message */}
        {message.text && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl border text-sm shadow-xl flex items-center gap-2 ${
            message.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' 
              : 'bg-rose-500/10 border-rose-500/25 text-rose-400'
          }`}>
            <span>{message.text}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-gray-400 font-semibold text-xs uppercase tracking-wider">Total Rooms</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-2xl sm:text-3xl font-black">{rooms.length}</span>
              <span className="p-1.5 bg-gray-100 rounded-lg text-gray-500"><Home size={16} /></span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-gray-400 font-semibold text-xs uppercase tracking-wider">Occupancy</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-2xl sm:text-3xl font-black text-indigo-400">{totalOccupied} <span className="text-xs text-gray-400 font-semibold">/ {rooms.length}</span></span>
              <span className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400"><Users size={16} /></span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-gray-400 font-semibold text-xs uppercase tracking-wider">Pending Bills</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-2xl sm:text-3xl font-black text-rose-400">{pendingPayments.length}</span>
              <span className="p-1.5 bg-rose-500/10 rounded-lg text-rose-400"><Clock size={16} /></span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-gray-400 font-semibold text-xs uppercase tracking-wider">Outstanding Dues</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-xl sm:text-2xl font-black text-amber-400">₹{totalPendingDues.toFixed(2)}</span>
              <span className="p-1.5 bg-amber-500/10 rounded-lg text-amber-400"><DollarSign size={16} /></span>
            </div>
          </div>
        </div>

        {/* LOADING INDICATOR */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
            <svg className="animate-spin h-8 w-8 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm font-medium">Fetching details...</span>
          </div>
        ) : (
          <>
            {/* TABS CONTAINER */}

            {/* 1. ROOMS TAB */}
            {activeTab === 'rooms' && (
              <div className="space-y-8">
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Room & Tenant Assignments</h2>
                    <p className="text-gray-400 text-xs mt-1">Manage physical units and allocate tenant occupancy.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => setIsRoomModalOpen(true)} variant="secondary" size="sm" className="flex items-center gap-1">
                      <Plus size={14} /> Add Room
                    </Button>
                    <Button onClick={() => setIsTenantModalOpen(true)} variant="secondary" size="sm" className="flex items-center gap-1">
                      <UserPlus size={14} /> Add Tenant
                    </Button>
                    <Button onClick={() => setIsAssignModalOpen(true)} variant="primary" size="sm" className="flex items-center gap-1">
                      <Link size={14} /> Link Tenant
                    </Button>
                  </div>
                </div>

                {/* Rooms Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rooms.map(room => {
                    const assignedTenant = tenants.find(t => t.assignedRoomId && t.assignedRoomId._id === room._id);
                    return (
                      <div key={room._id} className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col justify-between shadow-sm relative overflow-hidden group">
                        
                        {/* Occupancy Banner Line */}
                        <div className={`absolute top-0 left-0 right-0 h-[3px] ${room.isOccupied ? 'bg-indigo-500' : 'bg-gray-200'}`} />

                        <div>
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-lg font-bold text-gray-800">Room {room.roomNumber}</h3>
                              <p className="text-xs text-gray-400 mt-0.5">Base Rent: <span className="text-gray-700 font-semibold">₹{room.baseRent}/mo</span></p>
                              <p className="text-xs text-indigo-500 font-semibold mt-0.5">Deposit Balance: ₹{room.depositBalance || 0}</p>
                            </div>
                            <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                              room.isOccupied 
                                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                                : 'bg-gray-100 text-gray-500 border border-gray-200'
                            }`}>
                              {room.isOccupied ? 'Occupied' : 'Vacant'}
                            </span>
                          </div>

                          {/* Tenant Info */}
                          <div className="mt-5 p-3 rounded-xl bg-gray-50/40 border border-gray-200 text-xs">
                            {room.isOccupied && assignedTenant ? (
                              <div className="space-y-1">
                                <p className="font-bold text-gray-700">{assignedTenant.name}</p>
                                <p className="text-gray-400">{assignedTenant.email}</p>
                                {assignedTenant.phone && <p className="text-gray-400">{assignedTenant.phone}</p>}
                                
                                  <button 
                                    onClick={() => {
                                      setEditTenantForm({ id: assignedTenant.id, name: assignedTenant.name, email: assignedTenant.email, phone: assignedTenant.phone || '' });
                                      setIsEditTenantModalOpen(true);
                                    }}
                                    className="mt-2 text-indigo-500 hover:text-indigo-400 font-bold flex items-center gap-1 active:scale-[0.98] transition-all"
                                  >
                                    <Edit2 size={12} /> Edit Tenant
                                  </button>

                                <button 
                                  onClick={() => handleUnassignTenant(assignedTenant.id)}
                                  className="mt-2 text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 active:scale-[0.98] transition-all"
                                >
                                  <Unlink size={12} /> Unassign Tenant
                                </button>
                              </div>
                            ) : (
                              <p className="text-gray-400 italic text-center py-2">No tenant assigned</p>
                            )}
                          </div>
                        </div>

                        {/* Room Actions */}
                        <div className="mt-5 pt-3 border-t border-gray-200 flex justify-end">
                          
                          <button
                            onClick={() => {
                              setEditRoomForm({ id: room._id, roomNumber: room.roomNumber, baseRent: room.baseRent });
                              setIsEditRoomModalOpen(true);
                            }}
                            className="p-1.5 text-gray-400 hover:text-indigo-500 hover:bg-indigo-500/10 rounded-lg transition-colors mr-2"
                            title="Edit Room"
                          >
                            <Edit2 size={16} />
                          </button>

                          <button
                            onClick={() => handleDeleteRoom(room._id)}
                            className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                            title="Delete Room"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {rooms.length === 0 && (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-gray-200 rounded-2xl text-gray-400">
                      <p className="text-sm font-semibold">No rooms configured.</p>
                      <p className="text-xs mt-1">Click 'Add Room' above to create your first room assignment.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. BILLING TAB */}
            {activeTab === 'billing' && (
              <div className="space-y-8">
                {/* Billing Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Utility Billing & Payment Tracker</h2>
                    <p className="text-gray-400 text-xs mt-1">Log electricity readings, review Cloudinary meter captures, and monitor payments.</p>
                  </div>
                  <div>
                    <Button onClick={() => setIsBillModalOpen(true)} variant="primary" size="sm" className="flex items-center gap-1">
                      <Plus size={14} /> Log Utility Readings
                    </Button>
                  </div>
                </div>

                
                <div className="flex flex-col sm:flex-row gap-4 mb-4 bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Filter by Room</label>
                    <select
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={billingFilter.roomId}
                      onChange={(e) => setBillingFilter(prev => ({ ...prev, roomId: e.target.value }))}
                    >
                      <option value="">All Rooms</option>
                      {rooms.map(r => (
                        <option key={r._id} value={r._id}>Room {r.roomNumber}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Filter by Date</label>
                    <input
                      type="date"
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={billingFilter.month}
                      onChange={(e) => setBillingFilter(prev => ({ ...prev, month: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button variant="secondary" size="sm" onClick={() => setBillingFilter({ roomId: '', month: '' })}>Clear</Button>
                  </div>
                </div>

                {/* Ledger / Payments Table */}
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          <th className="px-6 py-4">Room</th>
                          <th className="px-6 py-4">Billing Month</th>
                          <th className="px-6 py-4">Meter Readings (Prev / Curr)</th>
                          <th className="px-6 py-4">Utility Cost</th>
                          <th className="px-6 py-4">Total Due Breakdown</th>
                          <th className="px-6 py-4">Meter Proof</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-sm">
                        {filteredBills.map(bill => (
                          <tr key={bill._id} className="hover:bg-white/20 transition-colors">
                            <td className="px-6 py-4 font-bold text-gray-800">
                              Room {bill.roomId?.roomNumber || 'Deleted'}
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-700">
                              {bill.billingMonth}
                            </td>
                            <td className="px-6 py-4 text-xs text-gray-500 space-y-0.5">
                              <p>Previous: <span className="text-gray-700 font-medium">{bill.previousReading} kWh</span></p>
                              <p>Current: <span className="text-gray-700 font-medium">{bill.currentReading} kWh</span></p>
                              <p>Consumed: <span className="text-indigo-400 font-bold">{(bill.currentReading - bill.previousReading)} kWh</span></p>
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-700">
                              ₹{bill.electricityBill.toFixed(2)}
                            </td>
                            
                            <td className="px-6 py-4 text-xs font-medium text-gray-700 space-y-1">
                              <p>Rent: <span className="text-gray-900 font-bold">₹{bill.roomId?.baseRent?.toFixed(2) || '0.00'}</span></p>
                              <p>Utility: <span className="text-gray-900 font-bold">₹{bill.electricityBill?.toFixed(2)}</span></p>
                              <p className="pt-1 border-t border-gray-100 text-indigo-600 font-bold">Total: ₹{bill.totalDue?.toFixed(2)}</p>
                            </td>

                            <td className="px-6 py-4">
                              {bill.cloudinaryImageUrl ? (
                                <button
                                  onClick={() => {
                                    setPreviewImageUrl(bill.cloudinaryImageUrl);
                                    setIsPreviewImageModalOpen(true);
                                  }}
                                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 active:scale-95 transition-all"
                                >
                                  <Camera size={14} /> View Image
                                </button>
                              ) : (
                                <span className="text-xs text-gray-400 italic">No image</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1 items-start">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${bill.rentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                  Rent: {bill.rentStatus || 'Pending'}
                                </span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${bill.utilityStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                  Utility: {bill.utilityStatus || 'Pending'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right flex items-center justify-end gap-2 h-full">
                              <Button
                                onClick={() => {
                                  setEditBillForm({
                                    id: bill._id,
                                    billingMonth: bill.billingMonth,
                                    previousReading: bill.previousReading,
                                    currentReading: bill.currentReading,
                                    electricityRate: bill.electricityRate
                                  });
                                  setIsEditBillModalOpen(true);
                                }}
                                variant="secondary"
                                size="sm"
                                className="px-2"
                                title="Edit Bill"
                              >
                                <Edit2 size={14} />
                              </Button>

                              <button
                                onClick={() => handleDeleteBill(bill._id)}
                                className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                                title="Delete Bill"
                              >
                                <Trash2 size={16} />
                              </button>
                              <Button
                                onClick={() => {
                                  const room = rooms.find(r => r._id === (bill.roomId?._id || bill.roomId));
                                  setPaymentForm({
                                    billId: bill._id,
                                    roomDeposit: room?.depositBalance || 0,
                                    baseRent: bill.baseRent || room?.baseRent || 0,
                                    electricityBill: bill.electricityBill || 0,
                                    rentStatus: bill.rentStatus || 'Pending',
                                    utilityStatus: bill.utilityStatus || 'Pending',
                                    amountReceived: '',
                                    payRent: false,
                                    payUtility: false
                                  });
                                  setIsPaymentModalOpen(true);
                                }}
                                variant="primary"
                                size="sm"
                                disabled={bill.rentStatus === 'Paid' && bill.utilityStatus === 'Paid'}
                              >
                                {bill.rentStatus === 'Paid' && bill.utilityStatus === 'Paid' ? 'Fully Paid' : 'Record Payment'}
                              </Button>
                            </td>
                          </tr>
                        ))}
                        {filteredBills.length === 0 && (
                          <tr>
                            <td colSpan="8" className="px-6 py-12 text-center text-gray-400 italic">
                              No utility bills logged yet. Click 'Log Utility Readings' to begin.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 3. SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="space-y-8 max-w-xl">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Global System Settings</h2>
                  <p className="text-gray-400 text-xs mt-1">Configure default rates used in the automated bill calculator.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
                  <form onSubmit={handleSaveSettings} className="space-y-6">
                    <Input
                      label="Electricity Rate (per kWh)"
                      name="electricRate"
                      type="number"
                      step="0.01"
                      placeholder="e.g. 0.15"
                      value={globalElectricRate}
                      onChange={(e) => setGlobalElectricRate(e.target.value)}
                      required
                    />

                    <Button type="submit" variant="primary" className="w-full">
                      Save Global Settings
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}

        {/* ============================================================== */}
        {/* MODALS */}
        {/* ============================================================== */}

        {/* 1. ROOM MODAL */}
        <Modal isOpen={isRoomModalOpen} onClose={() => setIsRoomModalOpen(false)} title="Create New Rental Room">
          <form onSubmit={handleCreateRoom} className="space-y-4">
            <Input
              label="Room Number / Name"
              name="roomNumber"
              placeholder="e.g. 101"
              value={roomForm.roomNumber}
              onChange={(e) => setRoomForm(prev => ({ ...prev, roomNumber: e.target.value }))}
              required
            />
            <Input
              label="Monthly Base Rent (₹)"
              name="baseRent"
              type="number"
              placeholder="e.g. 850"
              value={roomForm.baseRent}
              onChange={(e) => setRoomForm(prev => ({ ...prev, baseRent: e.target.value }))}
              required
            />
            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsRoomModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Create Room</Button>
            </div>
          </form>
        </Modal>

        {/* 2. TENANT MODAL */}
        <Modal isOpen={isTenantModalOpen} onClose={() => setIsTenantModalOpen(false)} title="Register Tenant User">
          <form onSubmit={handleCreateTenant} className="space-y-4">
            <Input
              label="Full Name"
              name="name"
              placeholder="e.g. Alice Johnson"
              value={tenantForm.name}
              onChange={(e) => setTenantForm(prev => ({ ...prev, name: e.target.value }))}
              required
            />
            <Input
              label="Email Address (Login ID)"
              name="email"
              type="email"
              placeholder="e.g. alice@email.com"
              value={tenantForm.email}
              onChange={(e) => setTenantForm(prev => ({ ...prev, email: e.target.value }))}
              required
            />
            <Input
              label="Login Password"
              name="password"
              type="password"
              placeholder="Minimum 6 characters"
              value={tenantForm.password}
              onChange={(e) => setTenantForm(prev => ({ ...prev, password: e.target.value }))}
              required
            />
            <Input
              label="Phone Number"
              name="phone"
              placeholder="e.g. 555-1234"
              value={tenantForm.phone}
              onChange={(e) => setTenantForm(prev => ({ ...prev, phone: e.target.value }))}
            />

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-gray-700">Profile Photo (Optional)</label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    setActionLoading(true);
                    try {
                      const formData = new FormData();
                      formData.append('file', file);
                      formData.append('upload_preset', 'trums_uploads');
                      
                      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dz72mhe0l';
                      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                        method: 'POST',
                        body: formData
                      });
                      const data = await res.json();
                      
                      if (data.secure_url) {
                        setTenantForm(prev => ({ ...prev, profileImageUrl: data.secure_url }));
                      } else {
                        showMsg('danger', 'Failed to upload profile image.');
                      }
                    } catch (err) {
                      showMsg('danger', 'Error uploading image.');
                    } finally {
                      setActionLoading(false);
                    }
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-colors"
                />
                {tenantForm.profileImageUrl && (
                  <img src={tenantForm.profileImageUrl} alt="Preview" className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                )}
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsTenantModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Create Tenant</Button>
            </div>
          </form>
        </Modal>

        {/* 3. LINK TENANT MODAL */}
        <Modal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} title="Link Tenant to Room">
          <form onSubmit={handleAssignTenant} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Select Room</label>
              <select
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={assignForm.roomId}
                onChange={(e) => setAssignForm(prev => ({ ...prev, roomId: e.target.value }))}
                required
              >
                <option value="">-- Choose Vacant/Occupied Room --</option>
                {rooms.map(r => (
                  <option key={r._id} value={r._id}>Room {r.roomNumber} (₹{r.baseRent}/mo)</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Select Tenant User</label>
              <select
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={assignForm.tenantId}
                onChange={(e) => setAssignForm(prev => ({ ...prev, tenantId: e.target.value }))}
                required
              >
                <option value="">-- Choose Tenant --</option>
                {tenants.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsAssignModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Link Assignment</Button>
            </div>
          </form>
        </Modal>

        {/* 4. UTILITY READINGS BILL MODAL */}
        <Modal isOpen={isBillModalOpen} onClose={() => setIsBillModalOpen(false)} title="Log Readings & Generate Bill">
          <form onSubmit={handleCreateBillSubmit} className="space-y-4">
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Select Room</label>
              <select
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={billForm.roomId}
                onChange={(e) => handleBillSelectRoom(e.target.value)}
                required
              >
                <option value="">-- Select Room to Read --</option>
                {rooms.filter(r => r.isOccupied).map(r => (
                  <option key={r._id} value={r._id}>Room {r.roomNumber}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Billing Date"
                name="billingMonth"
                type="date"
                value={billForm.billingMonth}
                onChange={(e) => setBillForm(prev => ({ ...prev, billingMonth: e.target.value }))}
                required
              />
              <Input
                label="Unit Rate (₹/kWh)"
                name="electricityRate"
                type="number"
                step="0.01"
                placeholder="0.15"
                value={billForm.electricityRate}
                onChange={(e) => setBillForm(prev => ({ ...prev, electricityRate: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Previous Reading"
                name="previousReading"
                type="number"
                placeholder="0"
                value={billForm.previousReading}
                onChange={(e) => setBillForm(prev => ({ ...prev, previousReading: e.target.value }))}
                required
              />
              <Input
                label="Current Reading"
                name="currentReading"
                type="number"
                placeholder="e.g. 1050"
                value={billForm.currentReading}
                onChange={(e) => setBillForm(prev => ({ ...prev, currentReading: e.target.value }))}
                required
              />
            </div>

            {/* Meter Photo Capture Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Meter Photo Proof</label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-200 hover:border-indigo-500/50 rounded-2xl cursor-pointer bg-white hover:bg-white transition-all p-4">
                  {imagePreview ? (
                    <div className="relative w-full h-full">
                      <img src={imagePreview} alt="Meter Preview" className="w-full h-full object-contain rounded-lg" />
                      <div className="absolute inset-0 bg-white/50 opacity-0 hover:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                        <span className="text-xs font-bold text-white flex items-center gap-1"><Camera size={14} /> Change Photo</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Camera className="w-8 h-8 text-gray-400 mb-2" />
                      <p className="text-xs text-gray-500 font-semibold">Click to Take Picture / Choose File</p>
                      <p className="text-[10px] text-slate-600 mt-1">Accepts camera snaps or photo uploads</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment" // Forces back camera on mobile phones!
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            </div>

            {/* Total Calculation Preview */}
            {billForm.roomId && billForm.currentReading && (Number(billForm.currentReading) >= Number(billForm.previousReading)) && (
              <div className="p-4 bg-indigo-600/5 border border-indigo-500/10 rounded-2xl text-xs space-y-1.5 text-gray-700">
                <div className="flex justify-between font-bold border-b border-gray-200 pb-1.5 text-indigo-400 uppercase tracking-wider">
                  <span>Bill Calculation Preview</span>
                </div>
                <div className="flex justify-between">
                  <span>Base Rent:</span>
                  <span>₹{rooms.find(r => r._id === billForm.roomId)?.baseRent.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Electricity Consumption:</span>
                  <span>{(Number(billForm.currentReading) - Number(billForm.previousReading))} kWh</span>
                </div>
                <div className="flex justify-between">
                  <span>Electricity Bill:</span>
                  <span>₹{((Number(billForm.currentReading) - Number(billForm.previousReading)) * Number(billForm.electricityRate)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-indigo-400 border-t border-gray-200 pt-1.5">
                  <span>Total Monthly Due:</span>
                  <span>₹{(rooms.find(r => r._id === billForm.roomId)?.baseRent + ((Number(billForm.currentReading) - Number(billForm.previousReading)) * Number(billForm.electricityRate))).toFixed(2)}</span>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsBillModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Calculate & Post</Button>
            </div>
          </form>
        </Modal>

        
        <Modal isOpen={isEditRoomModalOpen} onClose={() => setIsEditRoomModalOpen(false)} title="Edit Room">
          <form onSubmit={handleEditRoomSubmit} className="space-y-4">
            <Input
              label="Room Number / Name"
              name="roomNumber"
              value={editRoomForm.roomNumber}
              onChange={(e) => setEditRoomForm(prev => ({ ...prev, roomNumber: e.target.value }))}
              required
            />
            <Input
              label="Monthly Base Rent (₹)"
              name="baseRent"
              type="number"
              value={editRoomForm.baseRent}
              onChange={(e) => setEditRoomForm(prev => ({ ...prev, baseRent: e.target.value }))}
              required
            />
            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsEditRoomModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Update Room</Button>
            </div>
          </form>
        </Modal>

        <Modal isOpen={isEditTenantModalOpen} onClose={() => setIsEditTenantModalOpen(false)} title="Edit Tenant">
          <form onSubmit={handleEditTenantSubmit} className="space-y-4">
            <Input
              label="Full Name"
              name="name"
              value={editTenantForm.name}
              onChange={(e) => setEditTenantForm(prev => ({ ...prev, name: e.target.value }))}
              required
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={editTenantForm.email}
              onChange={(e) => setEditTenantForm(prev => ({ ...prev, email: e.target.value }))}
              required
            />
            <Input
              label="Phone Number"
              name="phone"
              value={editTenantForm.phone}
              onChange={(e) => setEditTenantForm(prev => ({ ...prev, phone: e.target.value }))}
            />
            
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-gray-700">Profile Photo</label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    setActionLoading(true);
                    try {
                      const formData = new FormData();
                      formData.append('file', file);
                      formData.append('upload_preset', 'trums_uploads');
                      
                      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dz72mhe0l';
                      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                        method: 'POST',
                        body: formData
                      });
                      const data = await res.json();
                      
                      if (data.secure_url) {
                        setEditTenantForm(prev => ({ ...prev, profileImageUrl: data.secure_url }));
                      } else {
                        showMsg('danger', 'Failed to upload profile image.');
                      }
                    } catch (err) {
                      showMsg('danger', 'Error uploading image.');
                    } finally {
                      setActionLoading(false);
                    }
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-colors"
                />
                {editTenantForm.profileImageUrl && (
                  <img src={editTenantForm.profileImageUrl} alt="Preview" className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                )}
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsEditTenantModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Update Tenant</Button>
            </div>
          </form>
        </Modal>

        
        {/* EDIT BILL MODAL */}
        <Modal isOpen={isEditBillModalOpen} onClose={() => setIsEditBillModalOpen(false)} title="Edit Utility Bill">
          <form onSubmit={handleEditBillSubmit} className="space-y-4">
              <Input
                label="Billing Date"
                name="billingMonth"
                type="date"
                value={editBillForm.billingMonth}
                onChange={(e) => setEditBillForm(prev => ({ ...prev, billingMonth: e.target.value }))}
                required
              />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Previous Reading"
                name="previousReading"
                type="number"
                value={editBillForm.previousReading}
                onChange={(e) => setEditBillForm(prev => ({ ...prev, previousReading: e.target.value }))}
                required
              />
              <Input
                label="Current Reading"
                name="currentReading"
                type="number"
                value={editBillForm.currentReading}
                onChange={(e) => setEditBillForm(prev => ({ ...prev, currentReading: e.target.value }))}
                required
              />
            </div>
            <Input
              label="Electricity Rate (₹)"
              name="electricityRate"
              type="number"
              step="0.01"
              value={editBillForm.electricityRate}
              onChange={(e) => setEditBillForm(prev => ({ ...prev, electricityRate: e.target.value }))}
              required
            />
            
            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsEditBillModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Update Bill</Button>
            </div>
          </form>
        </Modal>

        
        {/* RECORD PAYMENT MODAL */}
        <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title="Record Payment">
          <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 space-y-2">
              <div className="flex justify-between">
                <span>Pending Rent:</span>
                <span className={paymentForm.rentStatus === 'Paid' ? 'text-gray-400 line-through' : 'font-bold'}>₹{paymentForm.baseRent}</span>
              </div>
              <div className="flex justify-between">
                <span>Pending Utility:</span>
                <span className={paymentForm.utilityStatus === 'Paid' ? 'text-gray-400 line-through' : 'font-bold'}>₹{paymentForm.electricityBill}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-indigo-600 font-bold">
                <span>Current Deposit Balance:</span>
                <span>₹{paymentForm.roomDeposit}</span>
              </div>
            </div>

            <Input
              label="Amount Received Today (₹)"
              name="amountReceived"
              type="number"
              placeholder="e.g. 5000"
              value={paymentForm.amountReceived}
              onChange={(e) => setPaymentForm(prev => ({ ...prev, amountReceived: e.target.value }))}
              required
            />

            <div className="space-y-3 pt-2">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Apply Funds To:</label>
              
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  checked={paymentForm.payRent}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, payRent: e.target.checked }))}
                  disabled={paymentForm.rentStatus === 'Paid'}
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-800 text-sm">Pay Base Rent</span>
                  <span className="text-xs text-gray-500">Deducts ₹{paymentForm.baseRent} from available funds</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  checked={paymentForm.payUtility}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, payUtility: e.target.checked }))}
                  disabled={paymentForm.utilityStatus === 'Paid'}
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-800 text-sm">Pay Electricity Bill</span>
                  <span className="text-xs text-gray-500">Deducts ₹{paymentForm.electricityBill} from available funds</span>
                </div>
              </label>
            </div>

            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-xs">
              <div className="flex justify-between font-bold text-indigo-800">
                <span>New Deposit Balance:</span>
                <span>
                  ₹{(
                    Number(paymentForm.amountReceived || 0) + 
                    paymentForm.roomDeposit - 
                    (paymentForm.payRent ? paymentForm.baseRent : 0) - 
                    (paymentForm.payUtility ? paymentForm.electricityBill : 0)
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button onClick={() => setIsPaymentModalOpen(false)} variant="ghost">Cancel</Button>
              <Button type="submit" variant="primary" isLoading={actionLoading}>Process Payment</Button>
            </div>
          </form>
        </Modal>

        {/* 5. IMAGE PREVIEW MODAL */}
        <Modal isOpen={isPreviewImageModalOpen} onClose={() => setIsPreviewImageModalOpen(false)} title="Meter Reading Image Proof">
          <div className="flex flex-col items-center justify-center gap-4">
            <img src={previewImageUrl} alt="Meter Proof" className="max-w-full max-h-[70vh] rounded-xl object-contain border border-gray-200" />
            <Button onClick={() => setIsPreviewImageModalOpen(false)} variant="secondary" className="w-full">
              Close Preview
            </Button>
          </div>
        </Modal>

      </main>
    </div>
  );
};

export default AdminDashboard;
