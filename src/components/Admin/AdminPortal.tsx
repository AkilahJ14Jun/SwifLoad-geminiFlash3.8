'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  BarChart3,
  Users,
  Truck,
  MapPin,
  Settings,
  DollarSign,
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  FileSpreadsheet,
  RotateCcw,
  Search,
  Filter,
  Eye,
  Edit3,
  Navigation,
  MessageSquare,
  Plus,
  Layers,
  Sparkles,
  Calculator,
  Gift,
  Wallet,
  AlertCircle,
  ArrowUpRight,
  Sliders,
  Share2,
  X,
  UserCheck,
  Award,
  Timer,
  AlertOctagon,
  AlertTriangle,
  FileText,
  Globe,
  Building2,
  Save,
  Trash2,
  Power,
  CarFront,
} from 'lucide-react';
import { useLogistics } from '@/context/LogisticsContext';
import {
  AdminRole,
  VehicleCategory,
  TripStatus,
  VehicleConfig,
  ServiceZone,
  CustomerType,
  DistanceSlab,
  CustomerTypeSlabConfig,
  ReferralRecord,
  WalletTransaction,
  IncentiveSlab,
  DriverCancellationReason,
  BrandConfig,
  DriverPartner,
} from '@/types/logistics';
import { DEFAULT_BRAND_CONFIG } from '@/lib/data';
import { calculateSlabDistanceFare } from '@/lib/pricing';

const LeafletMap = dynamic(() => import('@/components/Map/LeafletMap'), { ssr: false });

export default function AdminPortal() {
  const {
    adminRole,
    setAdminRole,
    trips,
    drivers,
    driverGroups,
    vehicleConfigs,
    serviceZones,
    assignDriver,
    approveDriverKyc,
    rejectDriverKyc,
    registerDriver,
    updateDriverProfileDetails,
    toggleDriverOnline,
    deleteFleetVehicle,
    updateVehicleConfig,
    updateServiceZone,
    addAdminNote,
    exportCsvData,
    resetToDemoData,
    showToast,
    customerSlabConfigs,
    updateCustomerSlabConfig,
    referralConfig,
    updateReferralConfig,
    referrals,
    claimReferralBonus,
    updateDriverNegativeLimit,
    topUpDriverWallet,
    adjustWalletBalance,
    currentCustomer,
    topUpCustomerWallet,
    updateCustomerType,
    incentiveSlabs,
    updateIncentiveSlabs,
    dispatchTimeoutSecs,
    updateDispatchTimeoutSecs,
    cancellationSlabConfigs,
    updateCancellationSlabConfig,
    resetCancellationSlabsToDefault,
    driverLockouts,
    waiveDriverLockout,
    cancelTripByDriver,
    maxDocUploadSizeMb,
    updateMaxDocUploadSizeMb,
    brandConfig,
    updateBrandConfig,
  } = useLogistics();

  // Admin Navigation Tab
  const [adminTab, setAdminTab] = useState<
    | 'dashboard'
    | 'live-board'
    | 'fleet-map'
    | 'fleet-management'
    | 'drivers-kyc'
    | 'customer-categories'
    | 'slab-rates'
    | 'driver-incentives'
    | 'driver-cancellations'
    | 'referrals'
    | 'wallets'
    | 'pricing-zones'
    | 'finance'
    | 'audit'
    | 'brand-config'
  >('dashboard');

  // Brand & White-Label Form State
  const [brandForm, setBrandForm] = useState<BrandConfig>(brandConfig);
  useEffect(() => {
    setBrandForm(brandConfig);
  }, [brandConfig]);

  // Driver Incentives & Dispatch Timeout State (Changes Required Items 14 & 16)
  const [editingIncentiveSlab, setEditingIncentiveSlab] = useState<IncentiveSlab | null>(null);
  const [showAddIncentiveModal, setShowAddIncentiveModal] = useState<boolean>(false);
  const [newIncentiveTrips, setNewIncentiveTrips] = useState<number>(4);
  const [newIncentiveAmount, setNewIncentiveAmount] = useState<number>(25);
  const [newIncentiveLabel, setNewIncentiveLabel] = useState<string>('Milestone (4 Calls)');
  const [customTimeoutInput, setCustomTimeoutInput] = useState<number>(dispatchTimeoutSecs || 10);

  // Filters for Live Board
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [vehicleFilter, setVehicleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected trip for details modal
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState<string>('');
  const [reassignDriverId, setReassignDriverId] = useState<string>('');

  // Edit Vehicle Pricing / Zone Modal
  const [editingVehicle, setEditingVehicle] = useState<VehicleConfig | null>(null);
  const [editingZone, setEditingZone] = useState<ServiceZone | null>(null);

  // Vehicle Fleet Management State
  const [fleetSearchQuery, setFleetSearchQuery] = useState<string>('');
  const [fleetCategoryFilter, setFleetCategoryFilter] = useState<string>('ALL');
  const [fleetStatusFilter, setFleetStatusFilter] = useState<string>('ALL');
  const [fleetGroupFilter, setFleetGroupFilter] = useState<string>('ALL');
  const [editingFleetDriver, setEditingFleetDriver] = useState<DriverPartner | null>(null);
  const [confirmDeleteDriverId, setConfirmDeleteDriverId] = useState<string | null>(null);
  const [showAddFleetModal, setShowAddFleetModal] = useState<boolean>(false);
  const [newFleetForm, setNewFleetForm] = useState<{
    name: string;
    phone: string;
    email: string;
    vehicleCategory: VehicleCategory;
    vehicleModel: string;
    vehicleNumber: string;
    groupId: string;
    rcNumber: string;
    licenseNumber: string;
    insuranceNumber: string;
    autoVerifyKyc: boolean;
  }>({
    name: '',
    phone: '+91 ',
    email: '',
    vehicleCategory: 'tata_ace',
    vehicleModel: '',
    vehicleNumber: 'TN-37-',
    groupId: driverGroups[0]?.id || 'grp_cbe_central',
    rcNumber: '',
    licenseNumber: '',
    insuranceNumber: '',
    autoVerifyKyc: true,
  });

  // Slab Rates Management State
  const [selectedSlabCustType, setSelectedSlabCustType] = useState<CustomerType>('regular');
  const [editingSlabItem, setEditingSlabItem] = useState<{
    custType: CustomerType;
    slab: DistanceSlab;
  } | null>(null);
  const [showAddSlabModal, setShowAddSlabModal] = useState<boolean>(false);
  const [newSlabFrom, setNewSlabFrom] = useState<number>(0);
  const [newSlabTo, setNewSlabTo] = useState<number>(1);
  const [newSlabRate, setNewSlabRate] = useState<number>(50);
  const [newSlabType, setNewSlabType] = useState<'flat' | 'per_km'>('flat');
  const [newSlabLabel, setNewSlabLabel] = useState<string>('');

  // Interactive Live Slab Pricing Test Simulator State
  const [simTripKm, setSimTripKm] = useState<number>(3.0);
  const [simDriver1Dist, setSimDriver1Dist] = useState<number>(1.0);
  const [simDriver2Dist, setSimDriver2Dist] = useState<number>(2.0);

  // Referral Programs Config State
  const [refD2D, setRefD2D] = useState<number>(referralConfig?.driverToDriverBonus || 500);
  const [refD2C, setRefD2C] = useState<number>(referralConfig?.driverToCustomerBonus || 100);
  const [refC2CRef, setRefC2CRef] = useState<number>(referralConfig?.customerToCustomerReferrerBonus || 150);
  const [refC2CNew, setRefC2CNew] = useState<number>(referralConfig?.customerToCustomerRefereeBonus || 100);
  const [referralFilter, setReferralFilter] = useState<string>('ALL');

  // Wallet Management Modals State
  const [editingDriverLimit, setEditingDriverLimit] = useState<{
    driverId: string;
    driverName: string;
    currentLimit: number;
  } | null>(null);
  const [newLimitInput, setNewLimitInput] = useState<number>(1500);

  const [topupTargetDriver, setTopupTargetDriver] = useState<{
    driverId: string;
    driverName: string;
  } | null>(null);
  const [driverTopupAmount, setDriverTopupAmount] = useState<number>(500);

  const [customerTopupAmount, setCustomerTopupAmount] = useState<number>(500);
  const [showCustomerTopupModal, setShowCustomerTopupModal] = useState<boolean>(false);

  // Customer Categorization Management (Requirement 8 - Changes Required.txt)
  const [customerSearchQuery, setCustomerSearchQuery] = useState<string>('');
  const [customerCategoryFilter, setCustomerCategoryFilter] = useState<string>('ALL');
  const [managedCustomers, setManagedCustomers] = useState<Array<{
    id: string;
    name: string;
    phone: string;
    email: string;
    company: string;
    type: CustomerType;
    tripsCount: number;
    totalSpend: number;
    joinedDate: string;
  }>>([
    {
      id: 'cust_curr',
      name: currentCustomer?.name || 'Kavitha Sundaram',
      phone: currentCustomer?.phone || '+91 98422 19283',
      email: currentCustomer?.email || 'kavitha.sundaram@gmail.com',
      company: currentCustomer?.companyName || 'Sundaram Precision Engineering CBE',
      type: currentCustomer?.customerType || 'regular',
      tripsCount: 14,
      totalSpend: 8450,
      joinedDate: '15-Aug-2026',
    },
    {
      id: 'cust_lmw',
      name: 'R. Soundararajan',
      phone: '+91 98422 10101',
      email: 'logistics@lmw.co.in',
      company: 'Lakshmi Machine Works (LMW) Foundry Division',
      type: 'corporate',
      tripsCount: 42,
      totalSpend: 78500,
      joinedDate: '01-Jul-2026',
    },
    {
      id: 'cust_texmo',
      name: 'Murugesan K.',
      phone: '+91 98422 20202',
      email: 'dispatch@texmopumps.com',
      company: 'Texmo Industries & Agricultural Pumps',
      type: 'corporate',
      tripsCount: 29,
      totalSpend: 46200,
      joinedDate: '12-Jul-2026',
    },
    {
      id: 'cust_murugan',
      name: 'N. Senthilkumar',
      phone: '+91 98422 30303',
      email: 'senthil@murugantextiles.com',
      company: 'Sri Murugan Textiles & Garments Peelamedu',
      type: 'multi_pickup',
      tripsCount: 19,
      totalSpend: 15800,
      joinedDate: '05-Aug-2026',
    },
    {
      id: 'cust_kovai',
      name: 'Balaji Narayanan',
      phone: '+91 98422 40404',
      email: 'kovaispares@gmail.com',
      company: 'Kovai Hardware & Industrial Spares Mart',
      type: 'regular',
      tripsCount: 8,
      totalSpend: 4900,
      joinedDate: '22-Aug-2026',
    },
    {
      id: 'cust_priyanka',
      name: 'Priyanka Ramesh',
      phone: '+91 98422 50505',
      email: 'priyanka@newhorizonauto.in',
      company: 'New Horizon Auto Spares Ganapathy',
      type: 'new',
      tripsCount: 2,
      totalSpend: 750,
      joinedDate: '28-Sep-2026',
    },
  ]);

  const handleUpdateCustomerCategory = (customerId: string, newType: CustomerType) => {
    setManagedCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, type: newType } : c))
    );
    if (customerId === 'cust_curr' || customerId === currentCustomer?.id) {
      updateCustomerType(newType);
    }
    showToast(`Categorized customer as ${newType.replace(/_/g, ' ').toUpperCase()}`);
  };

  const [inspectingTransactions, setInspectingTransactions] = useState<{
    title: string;
    balance: number;
    negativeLimit?: number;
    transactions: WalletTransaction[];
  } | null>(null);

  // Metrics Calculations
  const totalBookings = trips.length;
  const completedTrips = trips.filter((t) => t.status === 'DELIVERED').length;
  const activeTrips = trips.filter((t) => !['DELIVERED', 'CANCELLED'].includes(t.status)).length;
  const cancelledTrips = trips.filter((t) => t.status === 'CANCELLED').length;
  const gmv = trips.reduce((acc, t) => acc + (t.status !== 'CANCELLED' ? t.fare.totalFare : 0), 0);
  const totalCommission = trips.reduce((acc, t) => acc + (t.status === 'DELIVERED' ? t.fare.platformCommission : 0), 0);
  const onlineDrivers = drivers.filter((d) => d.isOnline).length;
  const pendingKyc = drivers.filter((d) => d.kycStatus === 'PENDING').length;
  const activeLockouts = driverLockouts.filter((l) => !l.isWaived && new Date(l.lockedUntil).getTime() > Date.now());
  const activeLockoutsCount = activeLockouts.length;

  const currentTripModal = trips.find((t) => t.id === selectedTripId);

  // Filtered trips
  const filteredTrips = trips.filter((t) => {
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (vehicleFilter !== 'ALL' && t.vehicleCategory !== vehicleFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        t.bookingCode.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.pickup.area.toLowerCase().includes(q) ||
        t.drop.area.toLowerCase().includes(q) ||
        (t.driverName && t.driverName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-slate-100 text-slate-900">
      {/* Top Admin Navigation & Role Switcher */}
      <header className="bg-slate-900 text-white px-5 py-3 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black flex items-center justify-center text-base shadow-sm">
            ⚡
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-tight flex items-center space-x-2">
              <span>{brandConfig.appName} Ops Command Portal</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono font-normal">
                {brandConfig.defaultCity} Central Hub ({brandConfig.defaultState})
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Real-time marketplace monitoring, dispatch & governance</p>
          </div>
        </div>

        {/* Role Switcher & Reset */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 bg-slate-800 p-1 rounded-lg border border-slate-700 text-xs">
            <span className="text-slate-400 text-[10px] px-1 font-semibold uppercase">Role:</span>
            {(['super_admin', 'dispatcher', 'support', 'finance'] as AdminRole[]).map((r) => (
              <button
                key={r}
                onClick={() => setAdminRole(r)}
                className={`px-2 py-1 rounded text-[11px] font-bold capitalize transition-colors ${
                  adminRole === r ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
                }`}
              >
                {r.replace('_', ' ')}
              </button>
            ))}
          </div>

          <button
            onClick={resetToDemoData}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1.5 rounded-lg border border-slate-700 flex items-center space-x-1"
            title="Reset to fresh demo data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </header>

      {/* Sub Tabs Bar */}
      <nav className="bg-white border-b border-slate-200 px-5 py-2 flex items-center space-x-2 overflow-x-auto text-xs font-semibold">
        {[
          { id: 'dashboard', label: 'Operations Dashboard', icon: BarChart3 },
          { id: 'live-board', label: 'Live Bookings Board', icon: Truck, badge: activeTrips },
          { id: 'fleet-map', label: 'Live Fleet Radar', icon: MapPin },
          { id: 'fleet-management', label: 'Vehicle Fleet', icon: CarFront, badge: drivers.length },
          { id: 'drivers-kyc', label: 'Driver Partners & KYC', icon: Users, badge: pendingKyc },
          { id: 'customer-categories', label: 'Customer Categories', icon: UserCheck },
          { id: 'slab-rates', label: 'Distance Slab Rates', icon: Calculator },
          { id: 'driver-incentives', label: 'Driver Incentives & Dispatch Timeout', icon: Award },
          { id: 'driver-cancellations', label: 'Cancellation Lockout Slabs', icon: AlertOctagon, badge: activeLockoutsCount > 0 ? activeLockoutsCount : undefined },
          { id: 'referrals', label: 'Referral Programs', icon: Gift },
          { id: 'wallets', label: 'Driver & Customer Wallets', icon: Wallet },
          { id: 'pricing-zones', label: 'Vehicle Matrix & Zones', icon: Settings },
          { id: 'finance', label: 'Finance & Reconciliation', icon: DollarSign },
          { id: 'audit', label: 'Audit Trail', icon: Shield },
          { id: 'brand-config', label: 'Brand & White-Label', icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id as any)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {/* ================= 1. DASHBOARD ================= */}
        {adminTab === 'dashboard' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Bookings</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{totalBookings}</div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                  {completedTrips} delivered • {activeTrips} active
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Marketplace GMV</div>
                <div className="text-2xl font-black text-slate-900 mt-1">₹{gmv.toLocaleString('en-IN')}</div>
                <div className="text-[11px] text-slate-500 font-medium mt-1">Gross Merchandise Value</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Platform Revenue</div>
                <div className="text-2xl font-black text-emerald-600 mt-1">₹{totalCommission.toLocaleString('en-IN')}</div>
                <div className="text-[11px] text-emerald-700 font-semibold mt-1">18% avg platform take-rate</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Fleet Supply</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {onlineDrivers} <span className="text-sm font-normal text-slate-500">/ {drivers.length}</span>
                </div>
                <div className="text-[11px] text-amber-600 font-semibold mt-1">{pendingKyc} pending verification</div>
              </div>
            </div>

            {/* Quick Live Board Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Active Real-Time Freight Orders</h3>
                  <p className="text-xs text-slate-500">Live operational dispatch status across Coimbatore city</p>
                </div>
                <button
                  onClick={() => setAdminTab('live-board')}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
                >
                  <span>Go to Live Dispatch Board</span>
                  <span>➔</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {trips.slice(0, 3).map((tr) => (
                  <div
                    key={tr.id}
                    onClick={() => {
                      setSelectedTripId(tr.id);
                    }}
                    className="p-3 bg-slate-50 hover:bg-emerald-50/40 rounded-xl border border-slate-200 cursor-pointer transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">{tr.bookingCode}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          tr.status === 'DELIVERED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {tr.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 font-medium truncate">
                      {tr.pickup.area} ➔ {tr.drop.area}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                      <span>{tr.vehicleCategory}</span>
                      <span className="font-bold text-slate-900">₹{tr.fare.totalFare}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= 2. LIVE BOOKINGS BOARD ================= */}
        {adminTab === 'live-board' && (
          <div className="space-y-4">
            {/* Filter controls */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by code, customer, area..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 w-64"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-xl p-2 font-medium"
                >
                  <option value="ALL">All Trip Statuses</option>
                  <option value="SEARCHING">Searching</option>
                  <option value="DRIVER_ASSIGNED">Driver Assigned</option>
                  <option value="ARRIVING_PICKUP">Arriving Pickup</option>
                  <option value="AT_PICKUP">At Pickup</option>
                  <option value="IN_TRANSIT">In Transit</option>
                  <option value="ARRIVED_DESTINATION">Arrived Destination</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>

                <select
                  value={vehicleFilter}
                  onChange={(e) => setVehicleFilter(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-xl p-2 font-medium"
                >
                  <option value="ALL">All Vehicles</option>
                  <option value="2wheeler">2-Wheeler</option>
                  <option value="3wheeler">3-Wheeler</option>
                  <option value="tata_ace">Tata Ace</option>
                  <option value="pickup_8ft">8ft Pickup</option>
                </select>
              </div>

              {/* CSV Export */}
              <button
                onClick={() => exportCsvData('trips')}
                className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export Trips CSV</span>
              </button>
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3.5">Booking</th>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Route</th>
                      <th className="p-3.5">Vehicle</th>
                      <th className="p-3.5">Assigned Driver</th>
                      <th className="p-3.5">Fare</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTrips.map((tr) => (
                      <tr key={tr.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3.5">
                          <div className="font-extrabold text-slate-900">{tr.bookingCode}</div>
                          <div className="text-[10px] text-slate-400">{tr.createdAt.slice(11, 16)}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-semibold text-slate-800">{tr.customerName}</div>
                          <div className="text-[10px] text-slate-400">{tr.customerPhone}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-medium text-slate-800 truncate max-w-[160px]">{tr.pickup.area}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[160px]">➔ {tr.drop.area} ({tr.distanceKm}km)</div>
                        </td>
                        <td className="p-3.5 capitalize font-medium text-slate-700">
                          {tr.vehicleCategory.replace('_', ' ')}
                        </td>
                        <td className="p-3.5">
                          {tr.driverName ? (
                            <div>
                              <div className="font-semibold text-slate-900">{tr.driverName}</div>
                              <div className="text-[10px] text-slate-400">{tr.driverVehicleNumber}</div>
                            </div>
                          ) : (
                            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                              Unassigned
                            </span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <div className="font-black text-slate-900">₹{tr.fare.totalFare}</div>
                          <div className="text-[10px] text-emerald-600 font-medium">{tr.paymentMethod.replace('_', ' ')}</div>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              tr.status === 'DELIVERED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : tr.status === 'CANCELLED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {tr.status}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            onClick={() => setSelectedTripId(tr.id)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors flex items-center space-x-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. LIVE FLEET MAP ================= */}
        {adminTab === 'fleet-map' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Live Coimbatore Fleet Telematics</h3>
                <p className="text-xs text-slate-500">
                  Tracking {onlineDrivers} active online drivers and {serviceZones.length} designated service zones across Coimbatore
                </p>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-600 font-medium">Online Drivers ({onlineDrivers})</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-slate-600 font-medium">Service Zones ({serviceZones.length})</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-600 font-medium">Coimbatore Hubs</span>
                </div>
              </div>
            </div>

            <LeafletMap
              center={{ lat: 11.0168, lng: 76.9558 }}
              zoom={12}
              zones={serviceZones}
              drivers={drivers.filter((d) => d.isOnline).map((d) => ({
                lat: d.currentLocation.lat,
                lng: d.currentLocation.lng,
                label: d.name,
                name: d.name,
                vehicleModel: d.vehicleModel,
                vehicleNumber: d.vehicleNumber,
                currentStatus: d.currentStatus,
                isOnline: d.isOnline,
              }))}
              pickup={{ lat: 11.0183, lng: 76.9634, label: 'Gandhipuram Central Logistics Hub' }}
              drop={{ lat: 11.0284, lng: 77.0252, label: 'Peelamedu Tech Logistics Hub' }}
              className="h-[560px] w-full rounded-2xl border border-slate-200 shadow-sm"
            />
          </div>
        )}

        {/* ================= 3B. VEHICLE FLEET MANAGEMENT ================= */}
        {adminTab === 'fleet-management' && (() => {
          const filteredFleet = drivers.filter((d) => {
            const q = fleetSearchQuery.trim().toLowerCase();
            const matchesQuery =
              !q ||
              d.vehicleNumber.toLowerCase().includes(q) ||
              d.vehicleModel.toLowerCase().includes(q) ||
              d.name.toLowerCase().includes(q) ||
              d.phone.toLowerCase().includes(q);
            const matchesCategory = fleetCategoryFilter === 'ALL' || d.vehicleCategory === fleetCategoryFilter;
            const matchesStatus =
              fleetStatusFilter === 'ALL' ||
              (fleetStatusFilter === 'ONLINE' && d.isOnline) ||
              (fleetStatusFilter === 'OFFLINE' && !d.isOnline) ||
              d.currentStatus === fleetStatusFilter;
            const matchesGroup = fleetGroupFilter === 'ALL' || d.groupId === fleetGroupFilter;
            return matchesQuery && matchesCategory && matchesStatus && matchesGroup;
          });

          const totalVehicles = drivers.length;
          const activeOnlineCount = drivers.filter((d) => d.isOnline).length;
          const busyCount = drivers.filter((d) => d.currentStatus === 'BUSY').length;
          const verifiedCount = drivers.filter((d) => d.kycStatus === 'VERIFIED').length;

          return (
            <div className="space-y-5">
              {/* Header & Actions */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
                    <CarFront className="w-4 h-4 text-emerald-600" />
                    <span>Vehicle Fleet Registry &amp; Operations Management</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Manage registered fleet vehicles, reassign vehicle classes &amp; dispatch groups, toggle availability, or onboard new fleet units
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => exportCsvData('drivers')}
                    className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2 rounded-xl flex items-center space-x-1.5 border border-slate-200"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Export Fleet CSV</span>
                  </button>
                  <button
                    onClick={() => setShowAddFleetModal(true)}
                    className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Fleet Vehicle</span>
                  </button>
                </div>
              </div>

              {/* Fleet KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Fleet Units</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{totalVehicles}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{vehicleConfigs.length} vehicle classes</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Online &amp; Available</div>
                  <div className="text-2xl font-extrabold text-emerald-600 mt-1">{activeOnlineCount}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{totalVehicles - activeOnlineCount} offline / maintenance</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">On Active Trip</div>
                  <div className="text-2xl font-extrabold text-amber-600 mt-1">{busyCount}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{Math.max(0, activeOnlineCount - busyCount)} idle &amp; ready</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">RC &amp; KYC Verified</div>
                  <div className="text-2xl font-extrabold text-blue-600 mt-1">{verifiedCount}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{totalVehicles - verifiedCount} pending / rejected</div>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setFleetCategoryFilter('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    fleetCategoryFilter === 'ALL'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All Categories ({drivers.length})
                </button>
                {vehicleConfigs.map((vc) => {
                  const count = drivers.filter((d) => d.vehicleCategory === vc.id).length;
                  return (
                    <button
                      key={vc.id}
                      onClick={() => setFleetCategoryFilter(vc.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        fleetCategoryFilter === vc.id
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {vc.name.split('(')[0].trim()} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Search & Filter Toolbar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div className="md:col-span-2 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={fleetSearchQuery}
                    onChange={(e) => setFleetSearchQuery(e.target.value)}
                    placeholder="Search by plate (e.g. TN-37), model, driver name or phone..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <select
                  value={fleetStatusFilter}
                  onChange={(e) => setFleetStatusFilter(e.target.value)}
                  className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ONLINE">Online Only</option>
                  <option value="IDLE">Idle &amp; Ready</option>
                  <option value="BUSY">On Trip (Busy)</option>
                  <option value="OFFLINE">Offline / Maintenance</option>
                </select>
                <select
                  value={fleetGroupFilter}
                  onChange={(e) => setFleetGroupFilter(e.target.value)}
                  className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700"
                >
                  <option value="ALL">All Dispatch Groups</option>
                  {driverGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.code} — {g.name.split('(')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>

              {/* Fleet Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {filteredFleet.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    No vehicles match the selected filters.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="py-3 px-4 font-bold">Vehicle &amp; Plate</th>
                          <th className="py-3 px-4 font-bold">Category &amp; Capacity</th>
                          <th className="py-3 px-4 font-bold">Assigned Driver</th>
                          <th className="py-3 px-4 font-bold">Dispatch Group</th>
                          <th className="py-3 px-4 font-bold">Status</th>
                          <th className="py-3 px-4 font-bold">RC / KYC</th>
                          <th className="py-3 px-4 font-bold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredFleet.map((drv) => {
                          const cat = vehicleConfigs.find((vc) => vc.id === drv.vehicleCategory);
                          return (
                            <tr key={drv.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4">
                                <div className="font-mono font-extrabold text-slate-900 bg-slate-100 inline-block px-2 py-0.5 rounded border border-slate-200">
                                  {drv.vehicleNumber}
                                </div>
                                <div className="text-slate-600 font-medium mt-1">{drv.vehicleModel}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-800">{cat ? cat.name : drv.vehicleCategory}</div>
                                {cat && (
                                  <div className="text-[11px] text-slate-400">
                                    Max {cat.capacityKg} kg • {cat.dimensions}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2.5">
                                  <img
                                    src={drv.avatar}
                                    alt={drv.name}
                                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                                  />
                                  <div>
                                    <div className="font-bold text-slate-900">{drv.name}</div>
                                    <div className="text-[11px] text-slate-500">
                                      {drv.phone} • ★ {drv.rating.toFixed(2)} ({drv.totalTrips} trips)
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-slate-700">{drv.groupName}</div>
                                <div className="text-[11px] text-slate-400 truncate max-w-[200px]">{drv.locationRange}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                      !drv.isOnline || drv.currentStatus === 'OFFLINE'
                                        ? 'bg-slate-200 text-slate-700'
                                        : drv.currentStatus === 'BUSY'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    {drv.isOnline ? drv.currentStatus : 'OFFLINE'}
                                  </span>
                                  <button
                                    onClick={() => toggleDriverOnline(drv.id)}
                                    disabled={drv.currentStatus === 'BUSY'}
                                    title={drv.isOnline ? 'Set Offline (Maintenance)' : 'Bring Online'}
                                    className={`p-1 rounded-lg border transition-colors ${
                                      drv.currentStatus === 'BUSY'
                                        ? 'opacity-40 cursor-not-allowed border-slate-200 text-slate-400'
                                        : drv.isOnline
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                    }`}
                                  >
                                    <Power className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    drv.kycStatus === 'VERIFIED'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : drv.kycStatus === 'REJECTED'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {drv.kycStatus}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center space-x-1.5">
                                  <button
                                    onClick={() => setEditingFleetDriver({ ...drv })}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold inline-flex items-center space-x-1"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Edit</span>
                                  </button>
                                  {confirmDeleteDriverId === drv.id ? (
                                    <div className="inline-flex items-center space-x-1">
                                      <button
                                        onClick={() => {
                                          deleteFleetVehicle(drv.id);
                                          setConfirmDeleteDriverId(null);
                                        }}
                                        className="px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px]"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        onClick={() => setConfirmDeleteDriverId(null)}
                                        className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-600 font-semibold text-[11px]"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDeleteDriverId(drv.id)}
                                      disabled={drv.currentStatus === 'BUSY'}
                                      title={drv.currentStatus === 'BUSY' ? 'Cannot remove while on active trip' : 'Remove vehicle from fleet'}
                                      className={`p-1.5 rounded-lg border ${
                                        drv.currentStatus === 'BUSY'
                                          ? 'opacity-40 cursor-not-allowed border-slate-200 text-slate-400'
                                          : 'border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700'
                                      }`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ================= 4. DRIVER PARTNERS & KYC ================= */}
        {adminTab === 'drivers-kyc' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Driver Partner Onboarding & KYC Management</h3>
                <p className="text-xs text-slate-500">Verify driving licences, vehicle RC, and insurance before activation</p>
              </div>
              <button
                onClick={() => exportCsvData('drivers')}
                className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export Drivers CSV</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {drivers.map((drv) => (
                <div
                  key={drv.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={drv.avatar}
                        alt={drv.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-slate-200"
                      />
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{drv.name}</h4>
                        <p className="text-xs text-slate-500">{drv.phone} • {drv.email}</p>
                        <p className="text-[11px] font-mono text-slate-700 font-semibold">{drv.vehicleModel} ({drv.vehicleNumber})</p>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                        drv.kycStatus === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : drv.kycStatus === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800 animate-pulse'
                      }`}
                    >
                      {drv.kycStatus}
                    </span>
                  </div>

                  {/* Documents Preview */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 text-xs">
                    <div className="font-bold text-slate-600 text-[10px] uppercase tracking-wider">Uploaded Documents</div>
                    <div className="grid grid-cols-2 gap-2">
                      {drv.kycDocuments.map((doc, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white p-1.5 rounded-lg border text-[11px]">
                          <span className="truncate max-w-[110px]">{doc.docType.replace('_', ' ')}</span>
                          <span className={doc.verified ? 'text-emerald-600 font-bold' : 'text-amber-600 font-medium'}>
                            {doc.verified ? '✓' : 'Review'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* KYC Approval Action */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="text-xs text-slate-500">
                      Balance: <strong className="text-slate-800">₹{drv.wallet.balance}</strong>
                    </div>

                    {drv.kycStatus === 'PENDING' ? (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => rejectDriverKyc(drv.id, 'Unclear document photo')}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-xs"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => approveDriverKyc(drv.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow"
                        >
                          Approve KYC
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-emerald-600 font-semibold flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active Partner</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 4B. CUSTOMER CATEGORIZATION & PRICING TIERS (Requirement 8) ================= */}
        {adminTab === 'customer-categories' && (
          <div className="space-y-6">
            {/* Header & Description */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <UserCheck className="w-5 h-5 text-emerald-600" />
                    <span>Customer Directory & Categorization Management</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Categorize registered Coimbatore shippers into Regular, New User, Multi-Pickup, or Corporate B2B tiers to automatically apply distance tariffs and dispatch rules.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-3 py-1.5 rounded-xl border border-emerald-200">
                    {managedCustomers.length} Managed Shippers
                  </span>
                </div>
              </div>

              {/* 4 Category Descriptions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between font-bold text-blue-900">
                    <span>1. Regular Customer</span>
                    <span className="text-base">👤</span>
                  </div>
                  <p className="text-[11px] text-blue-800 leading-snug">
                    Standard intra-city freight rates for retail, trade shops, and everyday commercial cargo.
                  </p>
                </div>

                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span>2. New User</span>
                    <span className="text-base">✨</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-snug">
                    Welcome discount tier for first-time shippers. Subsidized initial distance slabs.
                  </p>
                </div>

                <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between font-bold text-amber-900">
                    <span>3. Multi-Pickup</span>
                    <span className="text-base">📍</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-snug">
                    Consolidated distribution tier for wholesalers with multi-stop pickup & drop hubs.
                  </p>
                </div>

                <div className="p-3.5 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between font-bold text-purple-900">
                    <span>4. Corporate B2B</span>
                    <span className="text-base">🏢</span>
                  </div>
                  <p className="text-[11px] text-purple-800 leading-snug">
                    Industrial manufacturers & foundry accounts. Priority SLA dispatch & monthly invoicing.
                  </p>
                </div>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search customer name, phone, company..."
                  value={customerSearchQuery}
                  onChange={(e) => setCustomerSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
                <span className="text-slate-400 font-bold mr-1 flex items-center">
                  <Filter className="w-3 h-3 mr-1" />
                  <span>Filter:</span>
                </span>
                {[
                  { id: 'ALL', label: 'All Customers' },
                  { id: 'regular', label: 'Regular' },
                  { id: 'new', label: 'New User' },
                  { id: 'multi_pickup', label: 'Multi-Pickup' },
                  { id: 'corporate', label: 'Corporate B2B' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCustomerCategoryFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors whitespace-nowrap ${
                      customerCategoryFilter === f.id
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Customers Categorization List Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                    <tr>
                      <th className="p-3.5">Shipper / Company</th>
                      <th className="p-3.5">Contact Details</th>
                      <th className="p-3.5">Activity</th>
                      <th className="p-3.5">Current Category</th>
                      <th className="p-3.5 text-center">Change Category (Admin Action)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {managedCustomers
                      .filter((c) => {
                        if (customerCategoryFilter !== 'ALL' && c.type !== customerCategoryFilter) return false;
                        if (customerSearchQuery) {
                          const q = customerSearchQuery.toLowerCase();
                          return (
                            c.name.toLowerCase().includes(q) ||
                            c.phone.toLowerCase().includes(q) ||
                            c.company.toLowerCase().includes(q)
                          );
                        }
                        return true;
                      })
                      .map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3.5">
                            <div className="font-bold text-slate-900 text-xs flex items-center space-x-1.5">
                              <span>{c.name}</span>
                              {c.id === 'cust_curr' && (
                                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.2 rounded">
                                  Active Session
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-normal">{c.company}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">Joined: {c.joinedDate}</div>
                          </td>

                          <td className="p-3.5 font-mono text-[11px]">
                            <div className="text-slate-800 font-bold">{c.phone}</div>
                            <div className="text-slate-400 text-[10px]">{c.email}</div>
                          </td>

                          <td className="p-3.5">
                            <div className="font-bold text-slate-800">{c.tripsCount} Bookings</div>
                            <div className="text-[11px] text-emerald-600 font-bold">₹{c.totalSpend.toLocaleString('en-IN')} spend</div>
                          </td>

                          <td className="p-3.5">
                            <span
                              className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                                c.type === 'regular'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : c.type === 'new'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : c.type === 'multi_pickup'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-purple-50 text-purple-700 border-purple-200'
                              }`}
                            >
                              <span>
                                {c.type === 'regular'
                                  ? '👤 Regular'
                                  : c.type === 'new'
                                  ? '✨ New User'
                                  : c.type === 'multi_pickup'
                                  ? '📍 Multi-Pickup'
                                  : '🏢 Corporate B2B'}
                              </span>
                            </span>
                          </td>

                          <td className="p-3.5 text-center">
                            <div className="inline-flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                              {[
                                { type: 'regular', label: 'Regular' },
                                { type: 'new', label: 'New' },
                                { type: 'multi_pickup', label: 'Multi' },
                                { type: 'corporate', label: 'Corporate' },
                              ].map((opt) => (
                                <button
                                  key={opt.type}
                                  type="button"
                                  onClick={() => handleUpdateCustomerCategory(c.id, opt.type as CustomerType)}
                                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                    c.type === opt.type
                                      ? 'bg-white text-slate-900 shadow-sm font-black ring-1 ring-slate-300'
                                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/60'
                                  }`}
                                  title={`Switch ${c.name} to ${opt.label} customer`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= 5. DISTANCE SLAB RATES ENGINE ================= */}
        {adminTab === 'slab-rates' && (
          <div className="space-y-6">
            {/* Header & Category Switcher */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <Calculator className="w-5 h-5 text-emerald-600" />
                    <span>Distance Slab Rates Engine (Marginal Slabs & Categories)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure slab distance rates. Distance from driver location to customer pickup and drop location calculates driver payout and customer quotes.
                  </p>
                </div>

                <button
                  onClick={() => {
                    const activeSlabConf = customerSlabConfigs.find((c) => c.customerType === selectedSlabCustType);
                    const lastTo = activeSlabConf?.slabs[activeSlabConf.slabs.length - 1]?.toKm || 5;
                    setNewSlabFrom(lastTo === 999 ? 5 : lastTo);
                    setNewSlabTo(lastTo === 999 ? 10 : lastTo + 2);
                    setNewSlabRate(9);
                    setNewSlabType('per_km');
                    setNewSlabLabel(`Above ${lastTo} km`);
                    setShowAddSlabModal(true);
                  }}
                  className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Distance Slab</span>
                </button>
              </div>

              {/* Customer Category Pills */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                {(
                  [
                    { type: 'regular', name: 'Regular Customer', desc: 'Standard slab rates' },
                    { type: 'new', name: 'New Customer', desc: 'Introductory promotional rates' },
                    { type: 'multi_pickup', name: 'Multiple Pickup Location', desc: 'Multi-stop transit slabs' },
                    { type: 'corporate', name: 'Corporate Customer', desc: 'Tiered contracted rates' },
                  ] as { type: CustomerType; name: string; desc: string }[]
                ).map((cat) => {
                  const isSel = selectedSlabCustType === cat.type;
                  return (
                    <button
                      key={cat.type}
                      onClick={() => setSelectedSlabCustType(cat.type)}
                      className={`px-3.5 py-2 rounded-xl text-left transition-all ${
                        isSel
                          ? 'bg-slate-900 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <div className="font-bold text-xs">{cat.name}</div>
                      <div className={`text-[10px] ${isSel ? 'text-emerald-300' : 'text-slate-500'}`}>
                        {cat.desc}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Slabs Grid for Selected Customer Category */}
              {(() => {
                const currentConfig =
                  customerSlabConfigs.find((c) => c.customerType === selectedSlabCustType) ||
                  customerSlabConfigs[0];

                return (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>
                        Configured Slabs for <strong>{currentConfig.customerTypeName}</strong>:
                      </span>
                      <span className="text-[11px] text-slate-400">{currentConfig.description}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      {currentConfig.slabs.map((slab, sIdx) => (
                        <div
                          key={slab.id || sIdx}
                          className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 relative group hover:border-emerald-300 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Slab #{sIdx + 1}
                            </span>
                            <button
                              onClick={() =>
                                setEditingSlabItem({ custType: selectedSlabCustType, slab: { ...slab } })
                              }
                              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          </div>

                          <div className="text-sm font-extrabold text-slate-900">
                            {slab.fromKm} to {slab.toKm >= 999 ? '∞' : `${slab.toKm} km`}
                          </div>

                          <div className="p-2 bg-white rounded-xl border border-slate-100 flex items-center justify-between">
                            <span className="text-xs text-slate-500">Rate:</span>
                            <span className="font-black text-emerald-600 text-sm">
                              ₹{slab.rate}
                              <span className="text-[10px] font-normal text-slate-400">
                                {slab.rateType === 'flat' ? ' (Flat Min)' : '/km'}
                              </span>
                            </span>
                          </div>

                          <div className="text-[10px] text-slate-500 truncate">{slab.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Live Interactive Pricing Simulation Sandbox */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 text-white rounded-3xl p-5 shadow-xl border border-slate-800 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-amber-400 text-lg">⚡</span>
                    <h4 className="font-extrabold text-sm text-white">
                      Live Slab Pricing Simulation Sandbox (Verify prompt requirement)
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400">
                    Demonstrates exact behavior: Driver 1 at 1 km away gets ₹68, Driver 2 at 2 km away gets ₹74. Customer quote uses farthest driver (₹74).
                  </p>
                </div>

                <div className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-xl font-mono">
                  Slab Rules: 0-1km flat ₹50 • 1-3km ₹6/km • 3-5km ₹6/km
                </div>
              </div>

              {/* Simulation Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 space-y-1.5">
                  <label className="text-slate-400 font-semibold">Customer Trip Distance (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={simTripKm}
                    onChange={(e) => setSimTripKm(Number(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 font-bold text-white text-sm"
                  />
                  <span className="text-[10px] text-slate-500">Pickup to drop distance</span>
                </div>

                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 space-y-1.5">
                  <label className="text-slate-400 font-semibold">Driver A Distance to Pickup (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={simDriver1Dist}
                    onChange={(e) => setSimDriver1Dist(Number(e.target.value) || 0.5)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 font-bold text-emerald-400 text-sm"
                  />
                  <span className="text-[10px] text-slate-500">e.g. 1.0 km away from customer</span>
                </div>

                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 space-y-1.5">
                  <label className="text-slate-400 font-semibold">Driver B Distance to Pickup (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={simDriver2Dist}
                    onChange={(e) => setSimDriver2Dist(Number(e.target.value) || 0.5)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 font-bold text-cyan-400 text-sm"
                  />
                  <span className="text-[10px] text-slate-500">e.g. 2.0 km away from customer</span>
                </div>
              </div>

              {/* Simulation Result Cards */}
              {(() => {
                const currentConfig =
                  customerSlabConfigs.find((c) => c.customerType === selectedSlabCustType) ||
                  customerSlabConfigs[0];
                const d1Total = Math.round((simDriver1Dist + simTripKm) * 10) / 10;
                const d2Total = Math.round((simDriver2Dist + simTripKm) * 10) / 10;
                const farthestDist = Math.max(simDriver1Dist, simDriver2Dist);
                const custTotal = Math.round((farthestDist + simTripKm) * 10) / 10;

                const d1Calc = calculateSlabDistanceFare(d1Total, currentConfig.slabs);
                const d2Calc = calculateSlabDistanceFare(d2Total, currentConfig.slabs);
                const custCalc = calculateSlabDistanceFare(custTotal, currentConfig.slabs);

                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Driver 1 Card */}
                    <div className="bg-slate-900/90 rounded-2xl p-4 border border-emerald-500/40 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-400">Driver A ({simDriver1Dist} km away)</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                          Total: {d1Total} km
                        </span>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">Task Payout on Driver App</div>
                        <div className="text-3xl font-black text-emerald-400 mt-1">₹{d1Calc.totalSlabCost}</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {simDriver1Dist}km approach + {simTripKm}km trip
                        </div>
                      </div>

                      <div className="space-y-1 text-[11px] text-slate-400">
                        {d1Calc.breakdown.map((b, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>{b.slabLabel}:</span>
                            <span className="text-slate-200 font-mono">₹{b.cost}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Driver 2 Card */}
                    <div className="bg-slate-900/90 rounded-2xl p-4 border border-cyan-500/40 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-cyan-400">Driver B ({simDriver2Dist} km away)</span>
                        <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded font-mono">
                          Total: {d2Total} km
                        </span>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">Task Payout on Driver App</div>
                        <div className="text-3xl font-black text-cyan-400 mt-1">₹{d2Calc.totalSlabCost}</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {simDriver2Dist}km approach + {simTripKm}km trip
                        </div>
                      </div>

                      <div className="space-y-1 text-[11px] text-slate-400">
                        {d2Calc.breakdown.map((b, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>{b.slabLabel}:</span>
                            <span className="text-slate-200 font-mono">₹{b.cost}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Customer Quoted Card */}
                    <div className="bg-slate-900/90 rounded-2xl p-4 border border-amber-500/40 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-amber-300">Customer Displayed Fare</span>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono font-bold">
                          Quoted via Farthest Driver ({farthestDist} km)
                        </span>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">Initial Customer Quote</div>
                        <div className="text-3xl font-black text-amber-400 mt-1">₹{custCalc.totalSlabCost}</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Based on {farthestDist}km max approach + {simTripKm}km trip
                        </div>
                      </div>

                      <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300 space-y-1">
                        <div className="font-bold flex items-center space-x-1">
                          <span>🛡️ Customer Protection Guarantee</span>
                        </div>
                        <p className="text-[10px] leading-relaxed text-amber-200/90">
                          Notice displayed: "Prices shown can vary. Quoted based on the farthest driver in your pickup range to guarantee no surprise fare increases when a driver accepts."
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ================= 5B. DRIVER INCENTIVES & DISPATCH TIMEFRAME (CHANGES REQUIRED ITEMS 14 & 16) ================= */}
        {adminTab === 'driver-incentives' && (
          <div className="space-y-6">
            {/* Panel 1: Driver Incentive Slabs Configuration */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    <span>Driver Daily Incentive Milestones & Slab Rewards</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure trip completion milestones and cash incentive rewards (e.g., 4 completed calls = ₹25 reward)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewIncentiveTrips(4);
                    setNewIncentiveAmount(25);
                    setNewIncentiveLabel('Milestone Reward');
                    setEditingIncentiveSlab(null);
                    setShowAddIncentiveModal(true);
                  }}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-sm cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Incentive Slab</span>
                </button>
              </div>

              {/* Slabs Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 uppercase font-bold border-b text-[11px]">
                      <th className="py-2.5 px-3">Completed Calls Required</th>
                      <th className="py-2.5 px-3">Incentive Reward (₹)</th>
                      <th className="py-2.5 px-3">Milestone Label</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {incentiveSlabs && incentiveSlabs.length > 0 ? (
                      [...incentiveSlabs]
                        .sort((a, b) => a.minCompletedTrips - b.minCompletedTrips)
                        .map((slab) => (
                          <tr key={slab.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-3 font-bold text-slate-800">
                              <span className="inline-flex items-center space-x-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-lg">
                                <span>🎯</span>
                                <span>{slab.minCompletedTrips} Completed Calls</span>
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-extrabold text-emerald-600 text-sm font-mono">
                                ₹{slab.incentiveAmount}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-slate-600 font-medium">
                              {slab.label}
                            </td>
                            <td className="py-3 px-3 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingIncentiveSlab(slab);
                                  setNewIncentiveTrips(slab.minCompletedTrips);
                                  setNewIncentiveAmount(slab.incentiveAmount);
                                  setNewIncentiveLabel(slab.label);
                                  setShowAddIncentiveModal(true);
                                }}
                                className="text-blue-600 hover:text-blue-800 font-bold hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = incentiveSlabs.filter((s) => s.id !== slab.id);
                                  updateIncentiveSlabs(updated);
                                }}
                                className="text-rose-600 hover:text-rose-800 font-bold hover:underline cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="text-center py-6 text-slate-400">
                          No driver incentive slabs configured yet. Click "+ Add Incentive Slab" above.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Informational Guidance Box */}
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200/80 text-xs text-amber-900 space-y-1">
                <div className="font-bold flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>How Driver Incentives Work</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Driver apps display the "Total Incentives" earned today on the home screen. For example, if a driver completes 4 calls, they unlock the ₹25 slab reward. Additional trips advance the driver towards the next milestone in real-time.
                </p>
              </div>
            </div>

            {/* Panel 2: Pickup Call Pop-up Timeframe Configuration (Item 16) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <Timer className="w-5 h-5 text-blue-600" />
                    <span>Pickup Call Pop-up Timeframe Configuration</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure the timeframe for which incoming pickup call pop-ups remain displayed to the driver before auto-cascading
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500 font-medium">Current Setting:</span>
                  <span className="text-sm font-extrabold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-xl font-mono">
                    {dispatchTimeoutSecs} Seconds
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="font-bold text-slate-700">Quick Preset Options</div>
                  <div className="grid grid-cols-4 gap-2">
                    {[5, 10, 15, 20].map((secs) => (
                      <button
                        key={secs}
                        type="button"
                        onClick={() => {
                          setCustomTimeoutInput(secs);
                          updateDispatchTimeoutSecs(secs);
                        }}
                        className={`py-2 px-2 rounded-xl font-bold border transition-all text-center cursor-pointer ${
                          dispatchTimeoutSecs === secs
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {secs}s {secs === 10 ? '(Default)' : ''}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Changes Required Specification Item 16 specifies a 10-second response window for pickup calls.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="font-bold text-slate-700">Custom Timeframe Duration</div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min={3}
                      max={60}
                      value={customTimeoutInput}
                      onChange={(e) => setCustomTimeoutInput(Number(e.target.value))}
                      className="w-28 p-2 bg-white border border-slate-300 rounded-xl font-mono font-bold text-center text-sm focus:outline-none focus:border-blue-500"
                    />
                    <span className="font-semibold text-slate-600">seconds</span>
                    <button
                      type="button"
                      onClick={() => updateDispatchTimeoutSecs(customTimeoutInput)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                    >
                      Save Timeframe
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    This determines the visible countdown seconds shown on the driver's order pop-up card.
                  </p>
                </div>
              </div>
            </div>

            {/* Panel 3: Driver Document Upload Standard Size Limit Configuration */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-emerald-600" />
                    <span>Driver Document Upload Limit Configuration</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure standard maximum upload file size per KYC/vehicle document (RC, DL, Insurance, Photos, Aadhar, PAN, Cheque)
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500 font-medium">Standard Limit:</span>
                  <span className="text-sm font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-xl font-mono">
                    {maxDocUploadSizeMb} MB
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="font-bold text-slate-700">Standard Presets</div>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 5].map((mb) => (
                      <button
                        key={mb}
                        type="button"
                        onClick={() => updateMaxDocUploadSizeMb(mb)}
                        className={`py-2 px-2 rounded-xl font-bold border transition-all text-center cursor-pointer ${
                          maxDocUploadSizeMb === mb
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {mb} MB {mb === 2 ? '(Standard)' : ''}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Standard limit is 2 MB. Uploads exceeding this threshold will be blocked with an alert on the Driver App.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div className="font-bold text-slate-700">Custom Size Limit</div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={maxDocUploadSizeMb}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 1 && val <= 25) updateMaxDocUploadSizeMb(val);
                      }}
                      className="w-28 p-2 bg-white border border-slate-300 rounded-xl font-mono font-bold text-center text-sm focus:outline-none focus:border-emerald-500"
                    />
                    <span className="font-semibold text-slate-600">MB per document</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Applies to RC Front/Back, Insurance, 4-side photos, DL Front/Back, Aadhar Front/Back, PAN, and Cancelled Cheque.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal: Add/Edit Incentive Slab */}
            {showAddIncentiveModal && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center space-x-2">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span>{editingIncentiveSlab ? 'Edit Incentive Slab' : 'Add New Incentive Slab'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddIncentiveModal(false)}
                      className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newIncentiveTrips <= 0 || newIncentiveAmount <= 0) return;

                      if (editingIncentiveSlab) {
                        const updated = (incentiveSlabs || []).map((s) =>
                          s.id === editingIncentiveSlab.id
                            ? {
                                ...s,
                                minCompletedTrips: Number(newIncentiveTrips),
                                incentiveAmount: Number(newIncentiveAmount),
                                label: newIncentiveLabel.trim() || `Milestone (${newIncentiveTrips} Calls)`,
                              }
                            : s
                        );
                        updateIncentiveSlabs(updated);
                      } else {
                        const newSlab: IncentiveSlab = {
                          id: `inc_slab_${Date.now()}`,
                          minCompletedTrips: Number(newIncentiveTrips),
                          incentiveAmount: Number(newIncentiveAmount),
                          label: newIncentiveLabel.trim() || `Milestone (${newIncentiveTrips} Calls)`,
                        };
                        updateIncentiveSlabs([...(incentiveSlabs || []), newSlab]);
                      }
                      setShowAddIncentiveModal(false);
                    }}
                    className="space-y-3.5 text-xs"
                  >
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Completed Calls Target *
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={newIncentiveTrips}
                        onChange={(e) => setNewIncentiveTrips(Number(e.target.value))}
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                        placeholder="e.g. 4"
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        Number of completed customer deliveries required
                      </span>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Incentive Reward Amount (₹) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 font-bold text-emerald-600">₹</span>
                        <input
                          type="number"
                          min={5}
                          required
                          value={newIncentiveAmount}
                          onChange={(e) => setNewIncentiveAmount(Number(e.target.value))}
                          className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                          placeholder="e.g. 25"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        Cash incentive bonus credited to driver's wallet
                      </span>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Milestone Title / Label
                      </label>
                      <input
                        type="text"
                        value={newIncentiveLabel}
                        onChange={(e) => setNewIncentiveLabel(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-amber-500"
                        placeholder="e.g. Silver Milestone (4 Calls)"
                      />
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t">
                      <button
                        type="button"
                        onClick={() => setShowAddIncentiveModal(false)}
                        className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-xl shadow-sm transition-colors cursor-pointer"
                      >
                        {editingIncentiveSlab ? 'Save Changes' : 'Create Slab'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= 5C. DRIVER CANCELLATION LOCKOUT SLABS (CONFIGURABLE ON ADMIN PORTAL) ================= */}
        {adminTab === 'driver-cancellations' && (
          <div className="space-y-6">
            {/* Header / Intro Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <AlertOctagon className="w-5 h-5 text-rose-600" />
                    <span>Driver Cancellation Penalty & Standby Slabs (Coimbatore Rules)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure mandatory order dispatch lockouts enforced when a driver partner accepts and later cancels an order.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={resetCancellationSlabsToDefault}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-colors border border-slate-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Factory Slabs (1, 2, 4, 6 hrs)</span>
                  </button>
                </div>
              </div>

              {/* Policy Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900">
                  <div className="font-extrabold text-amber-800 flex items-center space-x-1">
                    <span>🤒 Illness</span>
                  </div>
                  <div className="mt-1 text-[11px] text-amber-700">Immediate driver recovery buffer before handling freight.</div>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900">
                  <div className="font-extrabold text-blue-800 flex items-center space-x-1">
                    <span>🚛 Breakdown</span>
                  </div>
                  <div className="mt-1 text-[11px] text-blue-700">Mechanical, puncture, or towing triage period.</div>
                </div>
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-purple-900">
                  <div className="font-extrabold text-purple-800 flex items-center space-x-1">
                    <span>💼 Priority Work</span>
                  </div>
                  <div className="mt-1 text-[11px] text-purple-700">Urgent family / domestic commitment window.</div>
                </div>
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900">
                  <div className="font-extrabold text-rose-800 flex items-center space-x-1">
                    <span>🚨 Emergency</span>
                  </div>
                  <div className="mt-1 text-[11px] text-rose-700">Critical domestic, police or medical emergency window.</div>
                </div>
              </div>
            </div>

            {/* Configurable Hour Slabs Grid */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="border-b pb-3">
                <h4 className="font-extrabold text-sm text-slate-900">Lockout Duration Slabs Configuration</h4>
                <p className="text-xs text-slate-500">Edit the lockout penalty hours for each cancellation reason below. Changes apply instantly across Driver Apps.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {cancellationSlabConfigs.map((slab) => {
                  const displayBadge = slab.lockoutHours < 1
                    ? `${Math.round(slab.lockoutHours * 60)} Mins`
                    : `${slab.lockoutHours} Hr${slab.lockoutHours !== 1 ? 's' : ''}`;

                  const displayDesc = slab.lockoutHours < 1
                    ? `${Math.round(slab.lockoutHours * 60)} minute(s)`
                    : `${slab.lockoutHours} hour(s)`;

                  return (
                    <div
                      key={slab.reason}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3 flex flex-col justify-between hover:border-slate-300 transition-all shadow-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{slab.icon}</span>
                          <span className="text-xs font-mono font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {displayBadge}
                          </span>
                        </div>
                        <h5 className="font-black text-sm text-slate-900 mt-2">{slab.reason}</h5>
                        <p className="text-[11px] text-slate-500 mt-1 leading-snug">{slab.description}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <label className="text-[11px] font-bold text-slate-600 block">Lockout Penalty (Hours / Presets):</label>
                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => updateCancellationSlabConfig(slab.reason, Math.max(0.05, slab.lockoutHours - 0.25))}
                            className="w-7 h-7 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold flex items-center justify-center transition-colors text-xs"
                            title="Decrease hours (-15m)"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            step="0.05"
                            min="0.02"
                            max="72"
                            value={slab.lockoutHours}
                            onChange={(e) => updateCancellationSlabConfig(slab.reason, parseFloat(e.target.value) || 0.1)}
                            className="flex-1 py-1 px-1.5 bg-white border border-slate-300 rounded-lg text-center font-mono font-bold text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={() => updateCancellationSlabConfig(slab.reason, Math.min(72, slab.lockoutHours + 0.25))}
                            className="w-7 h-7 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold flex items-center justify-center transition-colors text-xs"
                            title="Increase hours (+15m)"
                          >
                            +
                          </button>
                        </div>

                        {/* Quick Presets for Admin testing and fleet policies */}
                        <div className="flex flex-wrap gap-1 pt-1">
                          {[
                            { label: '5m', val: 0.083 },
                            { label: '15m', val: 0.25 },
                            { label: '30m', val: 0.5 },
                            { label: '1h', val: 1 },
                            { label: '2h', val: 2 },
                            { label: '4h', val: 4 },
                            { label: '6h', val: 6 },
                          ].map((chip) => (
                            <button
                              key={chip.label}
                              type="button"
                              onClick={() => updateCancellationSlabConfig(slab.reason, chip.val)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                                Math.abs(slab.lockoutHours - chip.val) < 0.04
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {chip.label}
                            </button>
                          ))}
                        </div>

                        <div className="text-[10px] text-slate-500 text-center pt-0.5">
                          Active restriction: <strong className="text-slate-800">{displayDesc}</strong> standby
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Driver Lockouts Monitor */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                    {activeLockoutsCount}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">Active Driver Standby / Lockouts</h4>
                    <p className="text-xs text-slate-500">Drivers currently suspended from receiving or accepting orders due to unfulfilled trips</p>
                  </div>
                </div>
              </div>

              {activeLockouts.length === 0 ? (
                <div className="py-8 text-center text-slate-500 space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <div className="font-bold text-slate-700 text-sm">No Active Driver Lockouts</div>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    All registered driver partners in Coimbatore are currently eligible for live freight dispatch.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] border-b">
                      <tr>
                        <th className="py-2.5 px-3">Driver Partner</th>
                        <th className="py-2.5 px-3">Cancelled Trip</th>
                        <th className="py-2.5 px-3">Reason Category</th>
                        <th className="py-2.5 px-3">Penalty Duration</th>
                        <th className="py-2.5 px-3">Suspended Until</th>
                        <th className="py-2.5 px-3 text-right">Admin Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeLockouts.map((lockout) => {
                        const drv = drivers.find((d) => d.id === lockout.driverId);
                        const msLeft = Math.max(0, new Date(lockout.lockedUntil).getTime() - Date.now());
                        const hrsLeft = Math.floor(msLeft / 3600000);
                        const minsLeft = Math.ceil((msLeft % 3600000) / 60000);

                        return (
                          <tr key={`${lockout.driverId}_${lockout.lockedAt}`} className="hover:bg-slate-50/60">
                            <td className="py-3 px-3">
                              <div className="font-bold text-slate-800">{lockout.driverName || drv?.name || lockout.driverId}</div>
                              <div className="text-[11px] text-slate-500 font-mono">{drv?.phone || 'Phone'} • {drv?.vehicleModel || 'Tata Ace'}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-mono font-bold text-slate-700">#{lockout.bookingCode || lockout.tripId}</span>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full font-bold text-[11px] ${
                                lockout.reason === 'Illness'
                                  ? 'bg-amber-100 text-amber-800'
                                  : lockout.reason === 'Vehicle breakdown'
                                  ? 'bg-blue-100 text-blue-800'
                                  : lockout.reason === 'Priority personal work'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}>
                                <span>{lockout.reason === 'Illness' ? '🤒' : lockout.reason === 'Vehicle breakdown' ? '🚛' : lockout.reason === 'Priority personal work' ? '💼' : '🚨'}</span>
                                <span>{lockout.reason}</span>
                              </span>
                            </td>
                            <td className="py-3 px-3 font-semibold text-slate-700">
                              {lockout.lockoutHours} hour{lockout.lockoutHours !== 1 ? 's' : ''}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-bold text-slate-800">
                                {new Date(lockout.lockedUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              <div className="text-[11px] text-rose-600 font-semibold font-mono">
                                ⏳ {hrsLeft > 0 ? `${hrsLeft}h ${minsLeft}m` : `${minsLeft}m`} remaining
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => waiveDriverLockout(lockout.driverId)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-sm transition-colors cursor-pointer"
                              >
                                Waive Lockout (Unlock)
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Cancellation History Audit Log */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900">Cancellation Audit Trail</h4>
                  <p className="text-xs text-slate-500">Historical record of driver and order cancellations across Coimbatore fleet</p>
                </div>
              </div>

              <div className="space-y-2">
                {trips
                  .filter((t) => t.status === 'CANCELLED')
                  .slice(0, 5)
                  .map((t) => (
                    <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 font-mono">#{t.bookingCode}</span>
                          <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full uppercase">
                            Cancelled
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 mt-1">
                          <strong>Reason:</strong> {t.cancellationReason || 'Cancelled without completion'}
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-slate-500 font-mono">
                        {t.auditHistory && t.auditHistory.length > 0
                          ? new Date(t.auditHistory[t.auditHistory.length - 1].timestamp).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Logged'}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= 6. REFERRAL BONUS PROGRAMS ================= */}
        {adminTab === 'referrals' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <Gift className="w-5 h-5 text-indigo-600" />
                    <span>Referral Bonus Programs (Driver & Customer Programs)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure bonus reward amounts for driver-to-driver, driver-to-customer, and customer-to-customer referral loops.
                  </p>
                </div>

                <button
                  onClick={() => exportCsvData('referrals')}
                  className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export Referrals CSV</span>
                </button>
              </div>

              {/* 3 Program Configurations */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Track 1: Driver -> Driver */}
                <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider">
                      Track 1: Driver ➔ Driver
                    </span>
                    <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                      Peer Driver Onboarding
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    Existing driver partner invites another driver. Bonus credited to driver's wallet when the new driver verifies commercial KYC.
                  </p>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Driver Referral Bonus (₹)</label>
                    <input
                      type="number"
                      value={refD2D}
                      onChange={(e) => setRefD2D(Number(e.target.value) || 0)}
                      className="w-full p-2 bg-white border border-indigo-300 rounded-xl text-indigo-950 font-black text-base"
                    />
                  </div>
                </div>

                {/* Track 2: Driver -> Customer */}
                <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-emerald-950 uppercase tracking-wider">
                      Track 2: Driver ➔ Customer
                    </span>
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      Merchant Acquisition
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    Driver partner refers shippers, traders or industrial merchants. Bonus credited to driver wallet when customer completes their first booking.
                  </p>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">Driver Commission Bonus (₹)</label>
                    <input
                      type="number"
                      value={refD2C}
                      onChange={(e) => setRefD2C(Number(e.target.value) || 0)}
                      className="w-full p-2 bg-white border border-emerald-300 rounded-xl text-emerald-950 font-black text-base"
                    />
                  </div>
                </div>

                {/* Track 3: Customer -> Customer */}
                <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-amber-950 uppercase tracking-wider">
                      Track 3: Customer ➔ Customer
                    </span>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                      Viral Organic Loop
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    Existing shipper refers another shipper or friend. Referrer earns wallet credits and referee receives instant welcome discount credit.
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700">Referrer Bonus (₹)</label>
                      <input
                        type="number"
                        value={refC2CRef}
                        onChange={(e) => setRefC2CRef(Number(e.target.value) || 0)}
                        className="w-full p-2 bg-white border border-amber-300 rounded-xl text-amber-950 font-black text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-700">Referee Welcome (₹)</label>
                      <input
                        type="number"
                        value={refC2CNew}
                        onChange={(e) => setRefC2CNew(Number(e.target.value) || 0)}
                        className="w-full p-2 bg-white border border-amber-300 rounded-xl text-amber-950 font-black text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => {
                    updateReferralConfig({
                      driverToDriverBonus: refD2D,
                      driverToCustomerBonus: refD2C,
                      customerToCustomerReferrerBonus: refC2CRef,
                      customerToCustomerRefereeBonus: refC2CNew,
                    });
                  }}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs shadow-lg transition-transform active:scale-95"
                >
                  Save Referral Bonus Matrix ➔
                </button>
              </div>
            </div>

            {/* Referral Tracking Ledger */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
                  <span>Referral Activity Ledger & Attribution</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                    {referrals.length} Total
                  </span>
                </h4>

                <div className="flex items-center space-x-1.5 text-xs">
                  {['ALL', 'CREDITED', 'PENDING'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setReferralFilter(f)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        referralFilter === f
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Track Type</th>
                      <th className="p-3">Referrer</th>
                      <th className="p-3">Referee</th>
                      <th className="p-3">Bonus Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Initiated</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {referrals
                      .filter((r) => (referralFilter === 'ALL' ? true : r.status === referralFilter))
                      .map((ref) => (
                        <tr key={ref.id} className="hover:bg-slate-50">
                          <td className="p-3">
                            <span className="font-bold text-slate-900">
                              {ref.type === 'DRIVER_TO_DRIVER'
                                ? 'Driver ➔ Driver'
                                : ref.type === 'DRIVER_TO_CUSTOMER'
                                ? 'Driver ➔ Customer'
                                : 'Customer ➔ Customer'}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="font-semibold text-slate-800">{ref.referrerName}</div>
                            <div className="text-[10px] text-slate-400 capitalize">{ref.referrerRole}</div>
                          </td>
                          <td className="p-3">
                            <div className="font-semibold text-slate-800">{ref.refereeName}</div>
                            <div className="text-[10px] text-slate-400">{ref.refereePhone || 'Registered User'}</div>
                          </td>
                          <td className="p-3">
                            <span className="font-black text-emerald-600">₹{ref.bonusAmount}</span>
                          </td>
                          <td className="p-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                ref.status === 'CREDITED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800 animate-pulse'
                              }`}
                            >
                              {ref.status}
                            </span>
                          </td>
                          <td className="p-3 text-[11px] text-slate-500 font-mono">
                            {new Date(ref.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-3 text-right">
                            {ref.status === 'PENDING' ? (
                              <button
                                onClick={() => claimReferralBonus(ref.id)}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow"
                              >
                                Credit Wallet
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400 font-semibold">Credited</span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= 7. DRIVER & CUSTOMER WALLETS FACILITY ================= */}
        {adminTab === 'wallets' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center space-x-2">
                    <Wallet className="w-5 h-5 text-emerald-600" />
                    <span>Marketplace Wallets & Driver Overdraft Governance</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Negative balance is permitted <strong>only for drivers</strong> subject to pre-determined limits fixed for each driver. Customer wallets strictly require non-negative balance.
                  </p>
                </div>

                <button
                  onClick={() => exportCsvData('wallets')}
                  className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export Wallets CSV</span>
                </button>
              </div>

              {/* KPI Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Total Driver Wallets</div>
                  <div className="text-xl font-black text-slate-900 mt-0.5">
                    ₹{drivers.reduce((acc, d) => acc + d.wallet.balance, 0).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{drivers.length} Registered Drivers</div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Drivers in Overdraft</div>
                  <div className="text-xl font-black text-amber-600 mt-0.5">
                    {drivers.filter((d) => d.wallet.balance < 0).length} Driver(s)
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Total utilized: ₹
                    {Math.abs(
                      drivers.filter((d) => d.wallet.balance < 0).reduce((acc, d) => acc + d.wallet.balance, 0)
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Customer Wallet Balance</div>
                  <div className="text-xl font-black text-emerald-600 mt-0.5">
                    ₹{currentCustomer.wallet.balance.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Strictly Non-Negative Policy</div>
                </div>
              </div>

              {/* Driver Wallets Table */}
              <div className="space-y-3 pt-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900">Driver Partner Wallets & Negative Limits</h4>
                  <span className="text-xs text-slate-500">Limits can be adjusted per driver based on rating & tenure</span>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="p-3">Driver Partner</th>
                        <th className="p-3">Vehicle / Number</th>
                        <th className="p-3">Current Balance</th>
                        <th className="p-3">Overdraft Limit Allowed</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {drivers.map((drv) => {
                        const isNeg = drv.wallet.balance < 0;
                        const limit = drv.wallet.negativeBalanceLimit || 1500;
                        return (
                          <tr key={drv.id} className="hover:bg-slate-50">
                            <td className="p-3">
                              <div className="font-bold text-slate-900">{drv.name}</div>
                              <div className="text-[10px] text-slate-400">{drv.phone}</div>
                            </td>
                            <td className="p-3">
                              <div className="font-semibold text-slate-800">{drv.vehicleModel}</div>
                              <div className="text-[10px] font-mono text-slate-500">{drv.vehicleNumber}</div>
                            </td>
                            <td className="p-3">
                              <span
                                className={`font-black text-sm ${
                                  isNeg ? 'text-rose-600' : 'text-emerald-600'
                                }`}
                              >
                                {isNeg ? `-₹${Math.abs(drv.wallet.balance)}` : `₹${drv.wallet.balance}`}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center space-x-1.5">
                                <span className="font-bold text-slate-800">-₹{limit}</span>
                                <button
                                  onClick={() => {
                                    setEditingDriverLimit({
                                      driverId: drv.id,
                                      driverName: drv.name,
                                      currentLimit: limit,
                                    });
                                    setNewLimitInput(limit);
                                  }}
                                  className="text-[10px] text-blue-600 hover:underline font-bold"
                                >
                                  Edit Limit
                                </button>
                              </div>
                            </td>
                            <td className="p-3">
                              {isNeg ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                                  Overdraft Used (₹{Math.abs(drv.wallet.balance)} / ₹{limit})
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                  Good Standing
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() =>
                                    setTopupTargetDriver({ driverId: drv.id, driverName: drv.name })
                                  }
                                  className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg text-xs"
                                >
                                  Top-Up
                                </button>
                                <button
                                  onClick={() =>
                                    setInspectingTransactions({
                                      title: `${drv.name}'s Driver Wallet`,
                                      balance: drv.wallet.balance,
                                      negativeLimit: limit,
                                      transactions: drv.wallet.transactions || [],
                                    })
                                  }
                                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
                                >
                                  Ledger ({drv.wallet.transactions?.length || 0})
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Customer Wallet Section */}
              <div className="space-y-3 pt-3 border-t">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900">Customer Wallets</h4>
                  <span className="text-xs text-slate-500">Shippers & Merchants balance management</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">{currentCustomer.name}</div>
                    <div className="text-xs text-slate-500">
                      {currentCustomer.phone} • Category: <strong className="capitalize">{currentCustomer.customerType}</strong> • Referral Code: <strong className="font-mono">{currentCustomer.referralCode}</strong>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Wallet Balance</div>
                      <div className="text-xl font-black text-emerald-600">₹{currentCustomer.wallet.balance}</div>
                    </div>

                    <button
                      onClick={() => setShowCustomerTopupModal(true)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow"
                    >
                      Add Money
                    </button>

                    <button
                      onClick={() =>
                        setInspectingTransactions({
                          title: `${currentCustomer.name}'s Customer Wallet`,
                          balance: currentCustomer.wallet.balance,
                          transactions: currentCustomer.wallet.transactions || [],
                        })
                      }
                      className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs"
                    >
                      View Ledger
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 8. PRICING CONFIGURATION & GEOFENCES ================= */}
        {adminTab === 'pricing-zones' && (
          <div className="space-y-6">
            {/* Vehicle Pricing Configuration */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Dynamic Pricing Engine Matrix</h3>
                  <p className="text-xs text-slate-500">Configure base fares, per-km rates, and helper fees per vehicle class</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vehicleConfigs.map((veh) => (
                  <div key={veh.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-slate-900">{veh.name}</h4>
                      <button
                        onClick={() => setEditingVehicle(veh)}
                        className="text-xs font-bold text-emerald-600 hover:underline flex items-center space-x-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit Rates</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-white p-2 rounded-xl border">
                        <div className="text-[10px] text-slate-400">Base Fare</div>
                        <div className="font-extrabold text-slate-900 mt-0.5">₹{veh.baseFare}</div>
                        <div className="text-[9px] text-slate-400">Incl {veh.baseKm}km</div>
                      </div>
                      <div className="bg-white p-2 rounded-xl border">
                        <div className="text-[10px] text-slate-400">Per Km Rate</div>
                        <div className="font-extrabold text-slate-900 mt-0.5">₹{veh.perKmRate}/km</div>
                      </div>
                      <div className="bg-white p-2 rounded-xl border">
                        <div className="text-[10px] text-slate-400">Helper Fee</div>
                        <div className="font-extrabold text-slate-900 mt-0.5">₹{veh.helperFee}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Service Zones & Geofences */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Coimbatore Serviceability Zones & Surge</h3>
                  <p className="text-xs text-slate-500">Configure city polygons, active surge multipliers and coverage radius</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {serviceZones.map((zone) => (
                  <div key={zone.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{zone.name}</span>
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                        {zone.surgeMultiplier}x Surge
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Radius: {zone.radiusKm} km from center ({zone.center.lat.toFixed(3)}, {zone.center.lng.toFixed(3)})
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Pincodes: {zone.pincodes.join(', ')}
                    </div>
                    <button
                      onClick={() => setEditingZone(zone)}
                      className="text-[11px] text-emerald-600 font-bold hover:underline pt-1 block"
                    >
                      Update Surge Multiplier
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= 6. FINANCE & RECONCILIATION ================= */}
        {adminTab === 'finance' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Financial Ledger & Payout Reconciliation</h3>
                <p className="text-xs text-slate-500">Track digital payment settlements, cash collected, and tax breakdowns</p>
              </div>
              <button
                onClick={() => exportCsvData('finance')}
                className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export Finance CSV</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3.5">Booking Code</th>
                    <th className="p-3.5">Payment Method</th>
                    <th className="p-3.5">Gross GMV</th>
                    <th className="p-3.5">Platform Take (18%)</th>
                    <th className="p-3.5">Driver Payout</th>
                    <th className="p-3.5">GST (5%)</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trips.map((tr) => (
                    <tr key={tr.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-bold text-slate-900">{tr.bookingCode}</td>
                      <td className="p-3.5">{tr.paymentMethod.replace('_', ' ')}</td>
                      <td className="p-3.5 font-black text-slate-900">₹{tr.fare.totalFare}</td>
                      <td className="p-3.5 font-bold text-emerald-600">₹{tr.fare.platformCommission}</td>
                      <td className="p-3.5 font-semibold text-slate-800">₹{tr.fare.driverEarnings}</td>
                      <td className="p-3.5 text-slate-500">₹{tr.fare.taxGst}</td>
                      <td className="p-3.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {tr.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 7. AUDIT TRAIL ================= */}
        {adminTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900">System Audit Trail & Compliance Log</h3>
            <div className="space-y-2.5 text-xs">
              {trips.flatMap((t) => t.auditHistory).map((entry, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-800">{entry.event}</div>
                    <div className="text-[10px] text-slate-400">Actor: {entry.actor}</div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(entry.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 8. BRAND & WHITE-LABEL CONFIGURATION ================= */}
        {adminTab === 'brand-config' && (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 font-bold">
                    <Globe className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">
                      White-Label Brand & Regional Deployment Configuration
                    </h3>
                    <p className="text-xs text-slate-500">
                      Configure platform name, legal entities, order prefix, and regional hub on the fly without code changes.
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Active Brand: <strong>{brandConfig.appName}</strong> ({brandConfig.codePrefix})</span>
                </span>
              </div>
            </div>

            {/* Quick Regional Presets */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Quick Geographic Deployment Presets
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    Switch deployment localization for clients or multi-geographic franchises with one click:
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
                {[
                  {
                    name: 'Coimbatore Hub',
                    appName: 'Logi-X',
                    short: 'Logi-X',
                    company: 'Logi-X Technologies Pvt Ltd',
                    city: 'Coimbatore',
                    state: 'Tamil Nadu',
                    prefix: 'LGX',
                    phone: '1800-564-4900',
                    email: 'support@logi-x.app',
                  },
                  {
                    name: 'Chennai Metro',
                    appName: 'Logi-X Chennai',
                    short: 'Logi-X MAA',
                    company: 'Logi-X Coastal Freight Ltd',
                    city: 'Chennai',
                    state: 'Tamil Nadu',
                    prefix: 'LGX-MAA',
                    phone: '044-4900-5640',
                    email: 'support.maa@logi-x.app',
                  },
                  {
                    name: 'Bengaluru Tech',
                    appName: 'Logi-X Bangalore',
                    short: 'Logi-X BLR',
                    company: 'Logi-X Silicon Logistics Ltd',
                    city: 'Bengaluru',
                    state: 'Karnataka',
                    prefix: 'LGX-BLR',
                    phone: '080-4900-5640',
                    email: 'support.blr@logi-x.app',
                  },
                  {
                    name: 'Mumbai Western',
                    appName: 'Logi-X Mumbai',
                    short: 'Logi-X BOM',
                    company: 'Logi-X Western Express Ltd',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    prefix: 'LGX-BOM',
                    phone: '022-4900-5640',
                    email: 'support.bom@logi-x.app',
                  },
                  {
                    name: 'Pan-India SaaS',
                    appName: 'Logi-X Enterprise',
                    short: 'Logi-X',
                    company: 'Logi-X Global Freight Systems',
                    city: 'National Grid',
                    state: 'Pan-India',
                    prefix: 'LGX',
                    phone: '1800-LOGI-X',
                    email: 'enterprise@logi-x.app',
                  },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setBrandForm((prev) => ({
                        ...prev,
                        appName: preset.appName,
                        appShortName: preset.short,
                        companyName: preset.company,
                        defaultCity: preset.city,
                        defaultState: preset.state,
                        codePrefix: preset.prefix,
                        supportPhone: preset.phone,
                        supportEmail: preset.email,
                      }));
                      showToast(`Loaded preset for ${preset.name}`);
                    }}
                    className="p-3 rounded-xl bg-slate-800/80 hover:bg-emerald-950/40 border border-slate-700 hover:border-emerald-500/50 text-left transition-all group"
                  >
                    <div className="text-xs font-bold text-white group-hover:text-emerald-400 flex items-center justify-between">
                      <span>{preset.name}</span>
                      <span className="text-[10px] font-mono text-emerald-400">{preset.prefix}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">{preset.city}, {preset.state}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Main Configuration Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Settings (2 Cols) */}
              <div className="lg:col-span-2 space-y-5">
                {/* 1. Identity */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Brand & Solution Identity
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Solution Brand Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={brandForm.appName}
                        onChange={(e) => setBrandForm({ ...brandForm, appName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none font-semibold text-slate-900"
                        placeholder="e.g. Logi-X"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Displayed on navigation, titles, login screens</p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Short Brand Mark / Logo Text <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={brandForm.appShortName}
                        onChange={(e) => setBrandForm({ ...brandForm, appShortName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none font-semibold text-slate-900"
                        placeholder="e.g. Logi-X"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Short badge for driver and mobile app bars</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Legal Entity / Company Name
                      </label>
                      <input
                        type="text"
                        value={brandForm.companyName}
                        onChange={(e) => setBrandForm({ ...brandForm, companyName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none text-slate-800"
                        placeholder="e.g. Logi-X Technologies Pvt Ltd"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Used on invoices, QR receipts, terms & conditions</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Marketing Tagline / Slogan
                      </label>
                      <input
                        type="text"
                        value={brandForm.tagline}
                        onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none text-slate-800"
                        placeholder="e.g. Intelligent On-Demand Freight & Multi-Stop City Logistics"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Localization & Prefix */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Localization, Geography & Code Prefix
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Booking & Referral Prefix <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={brandForm.codePrefix}
                        onChange={(e) => setBrandForm({ ...brandForm, codePrefix: e.target.value.toUpperCase().trim() })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none font-mono font-bold text-emerald-700"
                        placeholder="e.g. LGX"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Prefix for orders (e.g. #{brandForm.codePrefix}-CBE-1024) and referral codes</p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Currency Symbol
                      </label>
                      <input
                        type="text"
                        value={brandForm.currencySymbol}
                        onChange={(e) => setBrandForm({ ...brandForm, currencySymbol: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none font-bold text-slate-800"
                        placeholder="e.g. ₹"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Symbol for pricing and driver earnings</p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Primary City / Operational Hub <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={brandForm.defaultCity}
                        onChange={(e) => setBrandForm({ ...brandForm, defaultCity: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none text-slate-800 font-semibold"
                        placeholder="e.g. Coimbatore"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        State / Region / Province <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={brandForm.defaultState}
                        onChange={(e) => setBrandForm({ ...brandForm, defaultState: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none text-slate-800 font-semibold"
                        placeholder="e.g. Tamil Nadu"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Support & Helpline */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
                    <Share2 className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Customer Care & Digital Links
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Support Toll-Free / Phone
                      </label>
                      <input
                        type="text"
                        value={brandForm.supportPhone}
                        onChange={(e) => setBrandForm({ ...brandForm, supportPhone: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none text-slate-800 font-mono"
                        placeholder="e.g. 1800-564-4900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Support Email
                      </label>
                      <input
                        type="email"
                        value={brandForm.supportEmail}
                        onChange={(e) => setBrandForm({ ...brandForm, supportEmail: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none text-slate-800 font-mono"
                        placeholder="e.g. support@logi-x.app"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Website Domain
                      </label>
                      <input
                        type="text"
                        value={brandForm.websiteUrl}
                        onChange={(e) => setBrandForm({ ...brandForm, websiteUrl: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none text-slate-800 font-mono"
                        placeholder="e.g. https://logi-x.app"
                      />
                    </div>
                  </div>
                </div>

                {/* Save & Reset Actions */}
                <div className="flex items-center space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!brandForm.appName.trim()) {
                        showToast('Please provide an App Name');
                        return;
                      }
                      updateBrandConfig(brandForm);
                    }}
                    className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Brand Configuration</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBrandForm(DEFAULT_BRAND_CONFIG);
                      updateBrandConfig(DEFAULT_BRAND_CONFIG);
                      showToast('Brand settings reset to Logi-X defaults');
                    }}
                    className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-semibold text-xs border border-slate-200 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset to Logi-X Default</span>
                  </button>
                </div>
              </div>

              {/* Live Preview Panel (1 Col) */}
              <div className="space-y-4">
                <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Live White-Label Preview
                    </h4>
                  </div>

                  {/* Customer Portal Mock */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                      1. Customer Header & Wallet
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-xs">
                            ⚡
                          </div>
                          <div>
                            <div className="text-xs font-black text-white">{brandForm.appName || 'Logi-X'}</div>
                            <div className="text-[10px] text-slate-400">{brandForm.defaultCity}, {brandForm.defaultState}</div>
                          </div>
                        </div>
                        <div className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono">
                          Wallet: {brandForm.currencySymbol}1,250
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Driver App Notification Mock */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                      2. Driver Incoming Call Alert
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold text-emerald-400">
                          #{brandForm.codePrefix || 'LGX'}-CBE-9821
                        </span>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">
                          8.4 km Pickup Call
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300">
                        Dispatch via <strong>{brandForm.appName}</strong> Express Network
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                        <span className="text-slate-400">Guaranteed Payout</span>
                        <span className="font-extrabold text-white text-xs">{brandForm.currencySymbol}245</span>
                      </div>
                    </div>
                  </div>

                  {/* Commercial Waybill SMS Mock */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                      3. Customer SMS Notification
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-300 font-mono leading-relaxed">
                      [{brandForm.codePrefix || 'LGX'}] Your booking #{brandForm.codePrefix || 'LGX'}-CBE-9821 is confirmed on {brandForm.appName}. Driver Murugan assigned. Support: {brandForm.supportPhone}.
                    </div>
                  </div>

                  {/* Legal Footer Mock */}
                  <div className="p-3 bg-slate-800/60 rounded-xl text-[10px] text-slate-400 space-y-1 border border-slate-800">
                    <div className="font-bold text-slate-300">{brandForm.companyName}</div>
                    <div>{brandForm.tagline}</div>
                    <div className="text-emerald-400 font-mono">{brandForm.supportEmail} • {brandForm.websiteUrl}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ================= MODAL: TRIP INSPECTION & MANUAL DISPATCH ================= */}
      {currentTripModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Trip Inspector: {currentTripModal.bookingCode}</h3>
                <p className="text-xs text-slate-500">Status: <strong>{currentTripModal.status}</strong></p>
              </div>
              <button onClick={() => setSelectedTripId(null)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Route */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div>Pickup: <strong>{currentTripModal.pickup.address}</strong></div>
                <div>Drop: <strong>{currentTripModal.drop.address}</strong></div>
                <div>Distance: <strong>{currentTripModal.distanceKm} km</strong></div>
                <div>Shipment: <strong>{currentTripModal.shipment.goodsCategory} (~{currentTripModal.shipment.approxWeightKg}kg)</strong></div>
                <div>OTPs: Pickup: <strong>{currentTripModal.shipment.pickupOtp}</strong> | Drop: <strong>{currentTripModal.shipment.deliveryOtp}</strong></div>
              </div>

              {/* Manual Dispatch / Reassignment */}
              {adminRole !== 'finance' && (
                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2">
                  <div className="font-bold text-blue-900 text-xs">Manual Dispatch / Reassign Driver</div>
                  <div className="flex items-center space-x-2">
                    <select
                      value={reassignDriverId}
                      onChange={(e) => setReassignDriverId(e.target.value)}
                      className="flex-1 p-2 bg-white border border-blue-300 rounded-lg text-xs"
                    >
                      <option value="">Select an available driver...</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.vehicleModel} - {d.vehicleCategory}) [{d.currentStatus}]
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        if (reassignDriverId) {
                          assignDriver(currentTripModal.id, reassignDriverId);
                          setSelectedTripId(null);
                        }
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-2 rounded-lg text-xs"
                    >
                      Assign
                    </button>
                  </div>
                </div>
              )}

              {/* Internal Notes */}
              <div className="space-y-2">
                <div className="font-bold text-slate-700">Internal Support & Ops Notes</div>
                {currentTripModal.internalNotes && currentTripModal.internalNotes.length > 0 ? (
                  <div className="space-y-1">
                    {currentTripModal.internalNotes.map((nt, i) => (
                      <div key={i} className="p-2 bg-slate-50 border rounded-lg text-slate-700 text-[11px]">
                        {nt}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-[11px]">No internal notes recorded.</p>
                )}
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add operational memo or call log..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className="flex-1 p-2 bg-slate-50 border rounded-lg text-xs"
                  />
                  <button
                    onClick={() => {
                      if (noteInput.trim()) {
                        addAdminNote(currentTripModal.id, noteInput.trim());
                        setNoteInput('');
                      }
                    }}
                    className="bg-slate-900 text-white font-bold px-3 py-2 rounded-lg text-xs"
                  >
                    Add Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT VEHICLE PRICING & SPECS ================= */}
      {editingVehicle && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Edit Vehicle Class: {editingVehicle.name}</h3>
              <button onClick={() => setEditingVehicle(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700">Display Name</label>
                <input
                  type="text"
                  value={editingVehicle.name}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, name: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700">Tagline / Description</label>
                <input
                  type="text"
                  value={editingVehicle.tagline}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, tagline: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Max Capacity (kg)</label>
                  <input
                    type="number"
                    value={editingVehicle.capacityKg}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, capacityKg: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Cargo Dimensions</label>
                  <input
                    type="text"
                    value={editingVehicle.dimensions}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, dimensions: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Base Fare (₹)</label>
                  <input
                    type="number"
                    value={editingVehicle.baseFare}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, baseFare: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Included Base Km</label>
                  <input
                    type="number"
                    value={editingVehicle.baseKm}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, baseKm: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Per Km (₹)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={editingVehicle.perKmRate}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, perKmRate: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Helper Fee (₹)</label>
                  <input
                    type="number"
                    value={editingVehicle.helperFee}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, helperFee: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Wait/min (₹)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={editingVehicle.waitingChargePerMin}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, waitingChargePerMin: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Default Surge Multiplier</label>
                <input
                  type="number"
                  step="0.05"
                  min="1.0"
                  max="3.0"
                  value={editingVehicle.surgeMultiplier}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, surgeMultiplier: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setEditingVehicle(null)}
                className="flex-1 py-2 text-xs bg-slate-100 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateVehicleConfig(editingVehicle);
                  setEditingVehicle(null);
                }}
                className="flex-1 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
              >
                Save Vehicle Config
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT FLEET VEHICLE ================= */}
      {editingFleetDriver && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">
                Manage Fleet Vehicle: {editingFleetDriver.vehicleNumber}
              </h3>
              <button onClick={() => setEditingFleetDriver(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Registration Number</label>
                  <input
                    type="text"
                    value={editingFleetDriver.vehicleNumber}
                    onChange={(e) =>
                      setEditingFleetDriver({ ...editingFleetDriver, vehicleNumber: e.target.value.toUpperCase() })
                    }
                    className="w-full p-2 bg-slate-50 border rounded-xl font-mono font-bold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Vehicle Category</label>
                  <select
                    value={editingFleetDriver.vehicleCategory}
                    onChange={(e) =>
                      setEditingFleetDriver({
                        ...editingFleetDriver,
                        vehicleCategory: e.target.value as VehicleCategory,
                      })
                    }
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  >
                    {vehicleConfigs.map((vc) => (
                      <option key={vc.id} value={vc.id}>
                        {vc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Vehicle Make &amp; Model</label>
                <input
                  type="text"
                  value={editingFleetDriver.vehicleModel}
                  onChange={(e) => setEditingFleetDriver({ ...editingFleetDriver, vehicleModel: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-semibold mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Assigned Driver Name</label>
                  <input
                    type="text"
                    value={editingFleetDriver.name}
                    onChange={(e) => setEditingFleetDriver({ ...editingFleetDriver, name: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-semibold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Driver Phone</label>
                  <input
                    type="text"
                    value={editingFleetDriver.phone}
                    onChange={(e) => setEditingFleetDriver({ ...editingFleetDriver, phone: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-semibold mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Operational Dispatch Group</label>
                <select
                  value={editingFleetDriver.groupId}
                  onChange={(e) => {
                    const grp = driverGroups.find((g) => g.id === e.target.value);
                    setEditingFleetDriver({
                      ...editingFleetDriver,
                      groupId: e.target.value,
                      groupName: grp ? grp.name : editingFleetDriver.groupName,
                      locationRange: grp ? grp.locationRange : editingFleetDriver.locationRange,
                    });
                  }}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-semibold mt-1"
                >
                  {driverGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.code} — {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Operational Status</label>
                  <select
                    value={editingFleetDriver.isOnline ? editingFleetDriver.currentStatus : 'OFFLINE'}
                    onChange={(e) => {
                      const val = e.target.value as 'IDLE' | 'BUSY' | 'OFFLINE';
                      setEditingFleetDriver({
                        ...editingFleetDriver,
                        isOnline: val !== 'OFFLINE',
                        currentStatus: val,
                      });
                    }}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  >
                    <option value="IDLE">ONLINE (IDLE)</option>
                    <option value="BUSY">ONLINE (BUSY)</option>
                    <option value="OFFLINE">OFFLINE / MAINTENANCE</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">RC / KYC Verification</label>
                  <select
                    value={editingFleetDriver.kycStatus}
                    onChange={(e) =>
                      setEditingFleetDriver({
                        ...editingFleetDriver,
                        kycStatus: e.target.value as 'PENDING' | 'VERIFIED' | 'REJECTED',
                      })
                    }
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  >
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setEditingFleetDriver(null)}
                className="flex-1 py-2 text-xs bg-slate-100 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateDriverProfileDetails(editingFleetDriver.id, {
                    vehicleNumber: editingFleetDriver.vehicleNumber,
                    vehicleCategory: editingFleetDriver.vehicleCategory,
                    vehicleModel: editingFleetDriver.vehicleModel,
                    name: editingFleetDriver.name,
                    phone: editingFleetDriver.phone,
                    groupId: editingFleetDriver.groupId,
                    groupName: editingFleetDriver.groupName,
                    locationRange: editingFleetDriver.locationRange,
                    isOnline: editingFleetDriver.isOnline,
                    currentStatus: editingFleetDriver.currentStatus,
                    kycStatus: editingFleetDriver.kycStatus,
                  });
                  setEditingFleetDriver(null);
                }}
                className="flex-1 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
              >
                Save Vehicle Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD FLEET VEHICLE ================= */}
      {showAddFleetModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Onboard New Vehicle to Fleet</h3>
              <button onClick={() => setShowAddFleetModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Vehicle Category *</label>
                  <select
                    value={newFleetForm.vehicleCategory}
                    onChange={(e) =>
                      setNewFleetForm({ ...newFleetForm, vehicleCategory: e.target.value as VehicleCategory })
                    }
                    className="w-full p-2 bg-slate-50 border rounded-xl font-bold mt-1"
                  >
                    {vehicleConfigs.map((vc) => (
                      <option key={vc.id} value={vc.id}>
                        {vc.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Registration Plate *</label>
                  <input
                    type="text"
                    placeholder="TN-37-XX-0000"
                    value={newFleetForm.vehicleNumber}
                    onChange={(e) =>
                      setNewFleetForm({ ...newFleetForm, vehicleNumber: e.target.value.toUpperCase() })
                    }
                    className="w-full p-2 bg-slate-50 border rounded-xl font-mono font-bold mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Vehicle Make &amp; Model *</label>
                <input
                  type="text"
                  placeholder="e.g. Tata Ace Gold / Mahindra Bolero"
                  value={newFleetForm.vehicleModel}
                  onChange={(e) => setNewFleetForm({ ...newFleetForm, vehicleModel: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Driver Name *</label>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={newFleetForm.name}
                    onChange={(e) => setNewFleetForm({ ...newFleetForm, name: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Driver Phone *</label>
                  <input
                    type="text"
                    placeholder="+91 98422 00000"
                    value={newFleetForm.phone}
                    onChange={(e) => setNewFleetForm({ ...newFleetForm, phone: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Dispatch Group</label>
                <select
                  value={newFleetForm.groupId}
                  onChange={(e) => setNewFleetForm({ ...newFleetForm, groupId: e.target.value })}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-semibold mt-1"
                >
                  {driverGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.code} — {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700">RC No.</label>
                  <input
                    type="text"
                    placeholder="TN37RC..."
                    value={newFleetForm.rcNumber}
                    onChange={(e) => setNewFleetForm({ ...newFleetForm, rcNumber: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">DL No.</label>
                  <input
                    type="text"
                    placeholder="TN37DL..."
                    value={newFleetForm.licenseNumber}
                    onChange={(e) => setNewFleetForm({ ...newFleetForm, licenseNumber: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Insurance</label>
                  <input
                    type="text"
                    placeholder="POL-..."
                    value={newFleetForm.insuranceNumber}
                    onChange={(e) => setNewFleetForm({ ...newFleetForm, insuranceNumber: e.target.value })}
                    className="w-full p-2 bg-slate-50 border rounded-xl mt-1"
                  />
                </div>
              </div>

              <label className="flex items-center space-x-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newFleetForm.autoVerifyKyc}
                  onChange={(e) => setNewFleetForm({ ...newFleetForm, autoVerifyKyc: e.target.checked })}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold text-slate-700">
                  Immediately verify KYC &amp; activate vehicle online
                </span>
              </label>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setShowAddFleetModal(false)}
                className="flex-1 py-2 text-xs bg-slate-100 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newFleetForm.name.trim() || !newFleetForm.vehicleModel.trim() || !newFleetForm.vehicleNumber.trim()) {
                    showToast('Please enter driver name, vehicle model, and registration number.');
                    return;
                  }
                  const grp = driverGroups.find((g) => g.id === newFleetForm.groupId);
                  registerDriver(
                    {
                      name: newFleetForm.name.trim(),
                      phone: newFleetForm.phone.trim(),
                      email: newFleetForm.email.trim() || `${newFleetForm.name.trim().toLowerCase().replace(/\s+/g, '.')}@swifload.test`,
                      vehicleCategory: newFleetForm.vehicleCategory,
                      vehicleModel: newFleetForm.vehicleModel.trim(),
                      vehicleNumber: newFleetForm.vehicleNumber.trim().toUpperCase(),
                      licenseNumber: newFleetForm.licenseNumber.trim() || 'PENDING-DL',
                      rcNumber: newFleetForm.rcNumber.trim() || newFleetForm.vehicleNumber.trim().toUpperCase(),
                      insuranceNumber: newFleetForm.insuranceNumber.trim() || 'PENDING-INS',
                      aadhaarNumber: 'XXXX-XXXX-0000',
                      accountName: newFleetForm.name.trim(),
                      accountNumber: '000000000000',
                      ifscCode: 'SBIN0000001',
                      upiId: 'pending@upi',
                    },
                    {
                      ...(grp ? { groupId: grp.id, groupName: grp.name, locationRange: grp.locationRange, currentLocation: grp.center } : {}),
                      ...(newFleetForm.autoVerifyKyc ? { kycStatus: 'VERIFIED', isOnline: true, currentStatus: 'IDLE' } : {}),
                    }
                  );
                  setShowAddFleetModal(false);
                  setNewFleetForm({
                    name: '',
                    phone: '+91 ',
                    email: '',
                    vehicleCategory: 'tata_ace',
                    vehicleModel: '',
                    vehicleNumber: 'TN-37-',
                    groupId: driverGroups[0]?.id || 'grp_cbe_central',
                    rcNumber: '',
                    licenseNumber: '',
                    insuranceNumber: '',
                    autoVerifyKyc: true,
                  });
                }}
                className="flex-1 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
              >
                Add to Fleet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT SERVICE ZONE SURGE ================= */}
      {editingZone && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <h3 className="font-bold text-sm text-slate-900">Edit Zone Surge: {editingZone.name}</h3>

            <div className="space-y-2 text-xs">
              <div>
                <label className="font-bold text-slate-700">Demand Surge Multiplier (e.g. 1.25x)</label>
                <input
                  type="number"
                  step="0.05"
                  min="1.0"
                  max="3.0"
                  value={editingZone.surgeMultiplier}
                  onChange={(e) => setEditingZone({ ...editingZone, surgeMultiplier: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-bold text-lg text-emerald-600"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setEditingZone(null)}
                className="flex-1 py-2 text-xs bg-slate-100 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateServiceZone(editingZone);
                  setEditingZone(null);
                }}
                className="flex-1 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
              >
                Save Zone Surge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT DISTANCE SLAB ================= */}
      {editingSlabItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Edit Distance Slab</h3>
                <p className="text-xs text-slate-500 capitalize">Category: {editingSlabItem.custType.replace('_', ' ')}</p>
              </div>
              <button
                onClick={() => setEditingSlabItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Slab Display Label</label>
                <input
                  type="text"
                  value={editingSlabItem.slab.label}
                  onChange={(e) =>
                    setEditingSlabItem({
                      ...editingSlabItem,
                      slab: { ...editingSlabItem.slab, label: e.target.value },
                    })
                  }
                  className="w-full p-2.5 bg-slate-50 border rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">From Distance (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={editingSlabItem.slab.fromKm}
                    onChange={(e) =>
                      setEditingSlabItem({
                        ...editingSlabItem,
                        slab: { ...editingSlabItem.slab, fromKm: Number(e.target.value) },
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">To Distance (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    value={editingSlabItem.slab.toKm}
                    onChange={(e) =>
                      setEditingSlabItem({
                        ...editingSlabItem,
                        slab: { ...editingSlabItem.slab, toKm: Number(e.target.value) },
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pricing Model</label>
                  <select
                    value={editingSlabItem.slab.rateType}
                    onChange={(e) =>
                      setEditingSlabItem({
                        ...editingSlabItem,
                        slab: {
                          ...editingSlabItem.slab,
                          rateType: e.target.value as 'flat' | 'per_km',
                        },
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
                  >
                    <option value="flat">Flat Minimum Price (₹)</option>
                    <option value="per_km">Per Kilometer Rate (₹/km)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Rate ({editingSlabItem.slab.rateType === 'flat' ? '₹ Flat' : '₹/km'})
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={editingSlabItem.slab.rate}
                    onChange={(e) =>
                      setEditingSlabItem({
                        ...editingSlabItem,
                        slab: { ...editingSlabItem.slab, rate: Number(e.target.value) },
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-extrabold text-emerald-600 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setEditingSlabItem(null)}
                className="flex-1 py-2.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const targetConfig = customerSlabConfigs.find((c) => c.customerType === editingSlabItem.custType);
                  if (targetConfig) {
                    const updatedSlabs = targetConfig.slabs.map((s) =>
                      s.id === editingSlabItem.slab.id ? editingSlabItem.slab : s
                    );
                    updateCustomerSlabConfig({ ...targetConfig, slabs: updatedSlabs });
                  }
                  setEditingSlabItem(null);
                }}
                className="flex-1 py-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-200"
              >
                Save Slab Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD NEW DISTANCE SLAB ================= */}
      {showAddSlabModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Add New Distance Slab</h3>
                <p className="text-xs text-slate-500 capitalize">Target Category: {selectedSlabCustType.replace('_', ' ')}</p>
              </div>
              <button
                onClick={() => setShowAddSlabModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Slab Label</label>
                <input
                  type="text"
                  placeholder="e.g. Above 5 to 10 km"
                  value={newSlabLabel}
                  onChange={(e) => setNewSlabLabel(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">From Distance (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={newSlabFrom}
                    onChange={(e) => setNewSlabFrom(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">To Distance (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    value={newSlabTo}
                    onChange={(e) => setNewSlabTo(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pricing Model</label>
                  <select
                    value={newSlabType}
                    onChange={(e) => setNewSlabType(e.target.value as 'flat' | 'per_km')}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
                  >
                    <option value="flat">Flat Minimum Price (₹)</option>
                    <option value="per_km">Per Kilometer Rate (₹/km)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Rate ({newSlabType === 'flat' ? '₹ Flat' : '₹/km'})
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={newSlabRate}
                    onChange={(e) => setNewSlabRate(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-extrabold text-emerald-600 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setShowAddSlabModal(false)}
                className="flex-1 py-2.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const targetConfig = customerSlabConfigs.find((c) => c.customerType === selectedSlabCustType);
                  if (targetConfig) {
                    const newSlab: DistanceSlab = {
                      id: `slab_${Date.now()}`,
                      fromKm: newSlabFrom,
                      toKm: newSlabTo,
                      rate: newSlabRate,
                      rateType: newSlabType,
                      label: newSlabLabel || `${newSlabFrom}-${newSlabTo} km`,
                    };
                    const updatedSlabs = [...targetConfig.slabs, newSlab].sort((a, b) => a.fromKm - b.fromKm);
                    updateCustomerSlabConfig({ ...targetConfig, slabs: updatedSlabs });
                  }
                  setShowAddSlabModal(false);
                  setNewSlabLabel('');
                }}
                className="flex-1 py-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-200"
              >
                Append Slab
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT DRIVER NEGATIVE LIMIT ================= */}
      {editingDriverLimit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Adjust Overdraft Limit</h3>
                <p className="text-xs text-slate-500">{editingDriverLimit.driverName} ({editingDriverLimit.driverId})</p>
              </div>
              <button
                onClick={() => setEditingDriverLimit(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Set the maximum negative wallet balance allowed for this driver. When balance drops below this threshold, the driver is restricted from receiving cash trips.
              </p>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Max Negative Balance Limit (₹)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-bold text-rose-500">-₹</span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={newLimitInput}
                    onChange={(e) => setNewLimitInput(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-base text-slate-900"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Allowed range: ₹0 (No credit) to ₹10,000</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setEditingDriverLimit(null)}
                className="flex-1 py-2.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateDriverNegativeLimit(editingDriverLimit.driverId, newLimitInput);
                  setEditingDriverLimit(null);
                }}
                className="flex-1 py-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-200"
              >
                Update Limit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: TOP-UP DRIVER WALLET ================= */}
      {topupTargetDriver && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Manual Driver Wallet Credit</h3>
                <p className="text-xs text-slate-500">{topupTargetDriver.driverName}</p>
              </div>
              <button
                onClick={() => setTopupTargetDriver(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Credit Amount (₹)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-bold text-emerald-600">₹</span>
                  <input
                    type="number"
                    min="50"
                    step="50"
                    value={driverTopupAmount}
                    onChange={(e) => setDriverTopupAmount(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-base text-emerald-700"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                {[200, 500, 1000, 2000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDriverTopupAmount(amt)}
                    className="flex-1 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[11px] font-bold text-slate-700"
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setTopupTargetDriver(null)}
                className="flex-1 py-2.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  topUpDriverWallet(topupTargetDriver.driverId, driverTopupAmount, 'Admin credit settlement');
                  setTopupTargetDriver(null);
                }}
                className="flex-1 py-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-200"
              >
                Credit ₹{driverTopupAmount}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: TOP-UP CUSTOMER WALLET ================= */}
      {showCustomerTopupModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Add Customer Wallet Credit</h3>
                <p className="text-xs text-slate-500">{currentCustomer.name} ({currentCustomer.phone})</p>
              </div>
              <button
                onClick={() => setShowCustomerTopupModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Credit Amount (₹)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-bold text-blue-600">₹</span>
                  <input
                    type="number"
                    min="50"
                    step="50"
                    value={customerTopupAmount}
                    onChange={(e) => setCustomerTopupAmount(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-base text-blue-700"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                {[100, 250, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCustomerTopupAmount(amt)}
                    className="flex-1 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[11px] font-bold text-slate-700"
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setShowCustomerTopupModal(false)}
                className="flex-1 py-2.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  topUpCustomerWallet(customerTopupAmount, 'Admin top-up / promotional balance');
                  setShowCustomerTopupModal(false);
                }}
                className="flex-1 py-2.5 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-200"
              >
                Credit ₹{customerTopupAmount}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: TRANSACTION LEDGER ================= */}
      {inspectingTransactions && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">{inspectingTransactions.title}</h3>
                <div className="flex items-center space-x-3 mt-1">
                  <span className="text-xs text-slate-500">
                    Current Balance:{' '}
                    <span className={`font-extrabold ${inspectingTransactions.balance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      ₹{inspectingTransactions.balance.toLocaleString('en-IN')}
                    </span>
                  </span>
                  {inspectingTransactions.negativeLimit !== undefined && (
                    <span className="text-xs text-slate-400">
                      Limit: -₹{inspectingTransactions.negativeLimit.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setInspectingTransactions(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {inspectingTransactions.transactions && inspectingTransactions.transactions.length > 0 ? (
                inspectingTransactions.transactions.map((tx) => (
                  <div key={tx.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-800">{tx.description}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(tx.timestamp).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })} • Ref: {tx.referenceId || tx.id}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`font-bold ${tx.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </span>
                      <div className="text-[10px] text-slate-400">
                        Bal: ₹{tx.balanceAfter.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  No transaction history recorded yet.
                </div>
              )}
            </div>

            <div className="pt-2 border-t">
              <button
                onClick={() => setInspectingTransactions(null)}
                className="w-full py-2.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 font-bold"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
