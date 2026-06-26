/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Factory, 
  Layers, 
  HelpCircle, 
  CheckCircle2, 
  TrendingUp, 
  Cpu, 
  Database,
  Calendar,
  Sparkles,
  RefreshCw,
  Bell,
  HardDrive,
  Users,
  ClipboardList,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Coins,
  Receipt,
  DollarSign,
  Package
} from "lucide-react";
import { ProductionOrder, ProductionStatus, SizeQuantities, Operator, WorkRecord, PaymentRecord, PhaseRates } from "./types";
import { AVAILABLE_SIZES, INITIAL_OPERATORS } from "./constants";
import OrderForm from "./components/OrderForm";
import OrderList from "./components/OrderList";
import StatsDashboard from "./components/StatsDashboard";
import OperatorAssignment from "./components/OperatorAssignment";
import PayrollManager from "./components/PayrollManager";
import InventoryManager from "./components/InventoryManager";


/// Sample seed data to ensure instant visual richness on load
const MOCK_INITIAL_ORDERS: ProductionOrder[] = [
  {
    id: "OP-001",
    date: "2026-06-12",
    modelId: "mod-urbano",
    modelName: "Urbano Neo (Casual)",
    colorId: "col-blanco",
    colorName: "Blanco Puro",
    colorHex: "#F9FAFB",
    sizes: {
      35: 0, 36: 0, 37: 1, 38: 2, 39: 2, 40: 3, 41: 3, 42: 2, 43: 1, 44: 1, 45: 0, 46: 0
    },
    totalPairs: 15,
    status: ProductionStatus.FINISHED,
    notes: "Lote finalizado con éxito, listo para despacho de almacén central.",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(), // 48 hours ago
    priority: "Baja"
  },
  {
    id: "OP-002",
    date: "2026-06-15",
    modelId: "mod-augusto",
    modelName: "Augusto S-10 (Mocasín Cuero)",
    colorId: "col-azul",
    colorName: "Azul Marino",
    colorHex: "#1E3A8A",
    sizes: {
      35: 1, 36: 1, 37: 1, 38: 1, 39: 2, 40: 2, 41: 3, 42: 2, 43: 1, 44: 1, 45: 0, 46: 0
    },
    totalPairs: 15,
    status: ProductionStatus.LASTING,
    notes: "Suela artesanal cosida a mano. Embalaje premium individual.",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 24 hours ago
    priority: "Media"
  },
  {
    id: "OP-003",
    date: "2026-06-18",
    modelId: "mod-veloce",
    modelName: "Veloce-X (Deportivo)",
    colorId: "col-negro",
    colorName: "Negro Obsidiana",
    colorHex: "#111827",
    sizes: {
      35: 0, 36: 0, 37: 0, 38: 0, 39: 2, 40: 3, 41: 3, 42: 4, 43: 2, 44: 1, 45: 0, 46: 0
    },
    totalPairs: 15,
    status: ProductionStatus.STITCHING,
    notes: "Utilizar cordones reflectantes de repuesto en el embalaje. Caja modelo deportivo estándar.",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    priority: "Alta"
  },
  {
    id: "OP-004",
    date: "2026-06-20",
    modelId: "mod-titan",
    modelName: "Titan B-90 (Bota de Seguridad)",
    colorId: "col-marron",
    colorName: "Marrón Cognac",
    colorHex: "#78350F",
    sizes: {
      35: 0, 36: 0, 37: 0, 38: 1, 39: 2, 40: 3, 41: 4, 42: 3, 43: 2, 44: 0, 45: 0, 46: 0
    },
    totalPairs: 15,
    status: ProductionStatus.QUEUE,
    notes: "Requiere puntera de acero homologada Tipo-1. Doble costura Kevlar.",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    priority: "Alta"
  }
];

const MOCK_INITIAL_WORK_RECORDS: WorkRecord[] = [
  {
    id: "REG-901",
    operatorId: "op-elena",
    operatorName: "Elena Díaz",
    orderId: "OP-001",
    modelName: "Urbano Neo (Casual)",
    colorName: "Blanco Puro",
    phase: ProductionStatus.FINISHED,
    pairs: 15,
    timestamp: new Date(Date.now() - 3600000 * 20).toISOString()
  },
  {
    id: "REG-902",
    operatorId: "op-santiago",
    operatorName: "Santiago Vargas",
    orderId: "OP-002",
    modelName: "Augusto S-10 (Mocasín Cuero)",
    colorName: "Azul Marino",
    phase: ProductionStatus.LASTING,
    pairs: 15,
    timestamp: new Date(Date.now() - 3600000 * 10).toISOString()
  },
  {
    id: "REG-903",
    operatorId: "op-maria",
    operatorName: "María Torres",
    orderId: "OP-003",
    modelName: "Veloce-X (Deportivo)",
    colorName: "Negro Obsidiana",
    phase: ProductionStatus.STITCHING,
    pairs: 15,
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

const MOCK_INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: "PAY-101",
    operatorId: "op-elena",
    operatorName: "Elena Díaz",
    amount: 10.00,
    date: new Date(Date.now() - 3600000 * 20).toISOString(),
    notes: "Adelanto de nómina aprobado",
    reference: "Efectivo"
  },
  {
    id: "PAY-102",
    operatorId: "op-maria",
    operatorName: "María Torres",
    amount: 15.00,
    date: new Date(Date.now() - 3600000 * 4).toISOString(),
    notes: "Pago parcial de lote de producción",
    reference: "Transferencia"
  }
];

const DEFAULT_PHASE_RATES: PhaseRates = {
  [ProductionStatus.QUEUE]: 0,
  [ProductionStatus.CUTTING]: 2.00,
  [ProductionStatus.STITCHING]: 6.00,
  [ProductionStatus.LASTING]: 3.00,
  [ProductionStatus.SOLING]: 3.00,
  [ProductionStatus.FINISHED]: 1.50,
  [ProductionStatus.ARCHIVED]: 0
};

export default function App() {
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [workRecords, setWorkRecords] = useState<WorkRecord[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [phaseRates, setPhaseRates] = useState<PhaseRates>(DEFAULT_PHASE_RATES);
  const [activeTab, setActiveTab] = useState<"plan" | "operators" | "payroll" | "inventory">("inventory");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(false);

  // Load from local storage or pre-populate
  useEffect(() => {
    const saved = localStorage.getItem("calzapro_production_orders_v6");
    if (saved) {
      try {
        setOrders(JSON.parse(saved));
      } catch (e) {
        console.error("No se pudieron cargar las órdenes de producción", e);
        setOrders(MOCK_INITIAL_ORDERS);
      }
    } else {
      setOrders(MOCK_INITIAL_ORDERS);
      localStorage.setItem("calzapro_production_orders_v6", JSON.stringify(MOCK_INITIAL_ORDERS));
    }

    const savedRecords = localStorage.getItem("calzapro_work_records_v1");
    if (savedRecords) {
      try {
        setWorkRecords(JSON.parse(savedRecords));
      } catch (e) {
        setWorkRecords(MOCK_INITIAL_WORK_RECORDS);
      }
    } else {
      setWorkRecords(MOCK_INITIAL_WORK_RECORDS);
      localStorage.setItem("calzapro_work_records_v1", JSON.stringify(MOCK_INITIAL_WORK_RECORDS));
    }

    const savedOperators = localStorage.getItem("calzapro_operators_v1");
    if (savedOperators) {
      try {
        setOperators(JSON.parse(savedOperators));
      } catch (e) {
        setOperators(INITIAL_OPERATORS);
      }
    } else {
      setOperators(INITIAL_OPERATORS);
      localStorage.setItem("calzapro_operators_v1", JSON.stringify(INITIAL_OPERATORS));
    }

    const savedPayments = localStorage.getItem("calzapro_payments_v2");
    if (savedPayments) {
      try {
        setPayments(JSON.parse(savedPayments));
      } catch (e) {
        setPayments(MOCK_INITIAL_PAYMENTS);
      }
    } else {
      setPayments(MOCK_INITIAL_PAYMENTS);
      localStorage.setItem("calzapro_payments_v2", JSON.stringify(MOCK_INITIAL_PAYMENTS));
    }

    const savedRates = localStorage.getItem("calzapro_phase_rates_v2");
    if (savedRates) {
      try {
        setPhaseRates(JSON.parse(savedRates));
      } catch (e) {
        setPhaseRates(DEFAULT_PHASE_RATES);
      }
    } else {
      setPhaseRates(DEFAULT_PHASE_RATES);
      localStorage.setItem("calzapro_phase_rates_v2", JSON.stringify(DEFAULT_PHASE_RATES));
    }
  }, []);

  // Save changes to localStorage helper
  const saveAndState = (newOrders: ProductionOrder[]) => {
    setOrders(newOrders);
    localStorage.setItem("calzapro_production_orders_v6", JSON.stringify(newOrders));
  };

  // Toast notification system
  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Add order
  const handleSaveOrder = (newOrder: ProductionOrder) => {
    const updated = [newOrder, ...orders];
    saveAndState(updated);
    showToast(`Órden registrada: ${newOrder.id} (${newOrder.totalPairs} pares). Código de seguimiento asignado con éxito.`, "success");
  };

  // Update status (e.g. advance stage)
  const handleUpdateStatus = (orderId: string, newStatus: ProductionStatus) => {
    const updated = orders.map((order) => {
      if (order.id === orderId) {
        return { ...order, status: newStatus };
      }
      return order;
    });
    saveAndState(updated);
    showToast(`Lote ${orderId} actualizado a estado: "${newStatus}"`, "info");
  };

  // Register operator work assignment and advance order state
  const handleRegisterWork = (orderId: string, operatorId: string) => {
    const operator = operators.find(op => op.id === operatorId);
    const order = orders.find(o => o.id === orderId);
    if (!operator || !order) return;

    const newStatus = operator.phase;

    // 1. Update order phase
    const updatedOrders = orders.map((o) => {
      if (o.id === orderId) {
        return { ...o, status: newStatus };
      }
      return o;
    });
    saveAndState(updatedOrders);

    // 2. Insert work record
    const newRecord: WorkRecord = {
      id: `REG-${Math.floor(100 + Math.random() * 900)}`,
      operatorId: operator.id,
      operatorName: operator.name,
      orderId: order.id,
      modelName: order.modelName,
      colorName: order.colorName,
      phase: newStatus,
      pairs: order.totalPairs,
      timestamp: new Date().toISOString()
    };

    const updatedRecords = [newRecord, ...workRecords];
    setWorkRecords(updatedRecords);
    localStorage.setItem("calzapro_work_records_v1", JSON.stringify(updatedRecords));

    showToast(`Trabajo registrado: Lote ${orderId} asignado y promovido a "${newStatus}" por ${operator.name} (${order.totalPairs} pares).`, "success");
  };

  const handleClearWorkRecords = () => {
    setWorkRecords([]);
    localStorage.setItem("calzapro_work_records_v1", JSON.stringify([]));
    showToast("Historial de operarios reiniciado con éxito.", "info");
  };

  // Finance and Payroll Action Handlers
  const handleAddPayment = (newPayment: Omit<PaymentRecord, "id">) => {
    const payment: PaymentRecord = {
      ...newPayment,
      id: `PAY-${Math.floor(100 + Math.random() * 900)}`
    };
    const updated = [payment, ...payments];
    setPayments(updated);
    localStorage.setItem("calzapro_payments_v2", JSON.stringify(updated));
    showToast(`Pago registrado para ${payment.operatorName} por $${payment.amount.toFixed(2)}.`, "success");
  };

  const handleDeletePayment = (paymentId: string) => {
    const payment = payments.find(p => p.id === paymentId);
    const updated = payments.filter((p) => p.id !== paymentId);
    setPayments(updated);
    localStorage.setItem("calzapro_payments_v2", JSON.stringify(updated));
    if (payment) {
      showToast(`Pago ${paymentId} anulado. Se reintegraron $${payment.amount.toFixed(2)} al saldo adeudado de ${payment.operatorName}.`, "info");
    }
  };

  const handleUpdateRates = (newRates: PhaseRates) => {
    setPhaseRates(newRates);
    localStorage.setItem("calzapro_phase_rates_v2", JSON.stringify(newRates));
    showToast("Estructura de tarifas actualizada con éxito.", "success");
  };

  // Delete / cancel order
  const handleDeleteOrder = (orderId: string) => {
    const updated = orders.filter((order) => order.id !== orderId);
    saveAndState(updated);
    showToast(`Orden de producción ${orderId} eliminada correctamente.`, "error");
  };

  // Reset database to default mock list
  const handleRestoreDefaults = () => {
    saveAndState(MOCK_INITIAL_ORDERS);
    setWorkRecords(MOCK_INITIAL_WORK_RECORDS);
    setPayments(MOCK_INITIAL_PAYMENTS);
    setPhaseRates(DEFAULT_PHASE_RATES);
    localStorage.setItem("calzapro_work_records_v1", JSON.stringify(MOCK_INITIAL_WORK_RECORDS));
    localStorage.setItem("calzapro_payments_v2", JSON.stringify(MOCK_INITIAL_PAYMENTS));
    localStorage.setItem("calzapro_phase_rates_v2", JSON.stringify(DEFAULT_PHASE_RATES));
    showToast("Planificación, operarios, planilla de pagos y tarifas reestablecidas correctamente.", "info");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans antialiased flex flex-col md:flex-row">
      
      {/* Toast Notification */}
      {notification && (
        <div id="toast-notification" className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div className={`px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 ${
            notification.type === "success" 
              ? "bg-emerald-600 border-emerald-500 text-white" 
              : notification.type === "error"
              ? "bg-rose-600 border-rose-500 text-white"
              : "bg-gray-900 border-gray-800 text-amber-300"
          }`}>
            <Bell className="w-4 h-4 text-white shrink-0 animate-pulse" />
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Backdrop for mobile navigation drawer */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)} 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-3xs transition-opacity duration-300"
        />
      )}

      {/* LEFT SIDEBAR (Enterprise Desk Nav) */}
      <aside className={`fixed inset-y-0 left-0 bg-slate-950 text-white w-64 z-50 border-r border-slate-900 transform md:transform-none md:translate-x-0 transition-transform duration-300 flex flex-col justify-between ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        
        {/* Top brand sector */}
        <div>
          <div className="p-4 border-b border-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-600 rounded-xl flex items-center justify-center text-white shadow-inner shrink-0">
                  <Factory className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-sm font-bold font-display tracking-tight text-white uppercase leading-none">
                    CalzaPro ERP
                  </h1>
                  <span className="text-[9px] text-amber-400 font-mono font-medium block mt-1">
                    Módulo de Taller v2.3
                  </span>
                </div>
              </div>

              {/* Close drawer on mobile */}
              <button 
                onClick={() => setSidebarOpen(false)} 
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg md:hidden cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation link group */}
          <nav className="p-3.5 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-2 block mb-2">
              Secciones del ERP
            </span>

            {/* TAB: Inventario & Alertas IA (MVP) */}
            <button
              onClick={() => {
                setActiveTab("inventory");
                setSidebarOpen(false);
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer group ${
                activeTab === "inventory"
                  ? "bg-amber-600 text-white font-bold shadow-xs shadow-amber-600/10"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Package className={`w-4 h-4 shrink-0 transition-colors ${
                  activeTab === "inventory" ? "text-white" : "text-slate-400 group-hover:text-amber-500"
                }`} />
                <span>Control de Inventario (MVP)</span>
              </div>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                activeTab === "inventory" ? "bg-amber-700 text-white" : "bg-amber-950/40 text-amber-400 border border-amber-900/30"
              }`}>
                IA
              </span>
            </button>

            {/* TAB 1: Planificación de producción */}
            <button
              onClick={() => {
                setActiveTab("plan");
                setSidebarOpen(false);
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer group ${
                activeTab === "plan"
                  ? "bg-amber-600 text-white font-bold shadow-xs shadow-amber-600/10"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className={`w-4 h-4 shrink-0 transition-colors ${
                  activeTab === "plan" ? "text-white" : "text-slate-400 group-hover:text-amber-500"
                }`} />
                <span>Planificación de producción</span>
              </div>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                activeTab === "plan" ? "bg-amber-700 text-white" : "bg-slate-900 text-slate-450 border border-slate-805"
              }`}>
                {orders.length}
              </span>
            </button>

            {/* TAB 2: Asignación de Operarios (Worker dashboard) */}
            <button
              onClick={() => {
                setActiveTab("operators");
                setSidebarOpen(false);
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer group ${
                activeTab === "operators"
                  ? "bg-amber-600 text-white font-bold shadow-xs shadow-amber-600/10"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className={`w-4 h-4 shrink-0 transition-colors ${
                  activeTab === "operators" ? "text-white" : "text-slate-400 group-hover:text-amber-500"
                }`} />
                <span>Asignación de Operarios</span>
              </div>
              {workRecords.length > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                  activeTab === "operators" ? "bg-amber-700 text-white" : "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 font-bold"
                }`}>
                  {workRecords.length}
                </span>
              )}
            </button>

            {/* TAB 3: Planilla Semanal (Financial dashboard) */}
            <button
              onClick={() => {
                setActiveTab("payroll");
                setSidebarOpen(false);
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer group ${
                activeTab === "payroll"
                  ? "bg-amber-600 text-white font-bold shadow-xs shadow-amber-600/10"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Coins className={`w-4 h-4 shrink-0 transition-colors ${
                  activeTab === "payroll" ? "text-white" : "text-slate-400 group-hover:text-amber-500"
                }`} />
                <span>Planilla Semanal</span>
              </div>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                activeTab === "payroll" ? "bg-amber-700 text-white" : "bg-slate-900 text-slate-450 border border-slate-805"
              }`}>
                {payments.length}
              </span>
            </button>
          </nav>
        </div>

        {/* Bottom Metadata & Supervisor widget */}
        <div className="p-3.5 border-t border-slate-900 space-y-3.5 bg-slate-950/60">
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-850 space-y-1">
            <span className="text-[9px] uppercase font-bold text-slate-550 font-mono tracking-wider block">Supervisor de Turno:</span>
            <span className="text-[11px] font-semibold text-slate-200 block truncate" title="medroavargas@gmail.com">
              medroavargas@gmail.com
            </span>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider">Línea de Enlace Activo</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-550 font-semibold font-mono">
            <span>Terminal: #3000</span>
            <span className="flex items-center gap-0.5 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              SSL
            </span>
          </div>
        </div>

      </aside>

      {/* RIGHT SIDE MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-h-screen md:pl-64">
        
        {/* Top Navbar */}
        <header className="bg-slate-950 text-white border-b border-slate-900 sticky top-0 z-45 shadow-sm h-14 shrink-0 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger menu toggle */}
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-lg md:hidden cursor-pointer"
              title="Abrir menú de navegación"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-amber-500 hidden sm:inline select-none">
                {activeTab === "plan" ? "Planificación" : "Factor Humano"}
              </span>
              <span className="text-slate-600 font-mono hidden sm:inline">•</span>
              <h1 className="text-xs sm:text-sm font-bold font-display tracking-tight text-white uppercase">
                {activeTab === "plan" ? "Planificación de producción" : "Asignación de Operarios"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {activeTab === "plan" && (
              <button
                onClick={() => setShowGuide(!showGuide)}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 rounded-lg text-[10.5px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Mostrar/ocultar paso a paso operativo de taller"
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden sm:inline">{showGuide ? "Ocultar Guía" : "Manual de Flujo"}</span>
              </button>
            )}

            <button
              onClick={handleRestoreDefaults}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-850 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Restaurar base de datos inicial de demostración"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Restablecer Simulación</span>
            </button>

            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono bg-slate-950 px-2 py-1 rounded-md border border-slate-900">
              <Database className="w-3 h-3 text-emerald-500 animate-pulse" />
              <span className="hidden xs:inline">DB: Conectado</span>
            </div>
          </div>

        </header>

        {/* Collapsible operating steps guide */}
        {showGuide && activeTab === "plan" && (
          <div className="bg-slate-950 text-white border-b border-amber-500/10 py-5 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-500 text-[10px] font-bold uppercase tracking-widest font-mono">Procedimiento Operativo de Taller</p>
                  <h2 className="text-base font-bold text-white mt-0.5 font-display">Guía de Planificación de Lotes ERP</h2>
                  <p className="text-slate-400 text-xs mt-1 max-w-4xl leading-relaxed">
                    Esta consola de grado industrial está optimizada para la visualización en computadoras de escritorio. 
                    Permite al supervisor de taller gestionar el flujo completo de calzado. Ingrese lotes en el formulario izquierdo, asegurando sumar el <b>estándar de 15 pares</b> para habilitar la firma de seguimiento secuencial. 
                  </p>
                </div>
                <button 
                  onClick={() => setShowGuide(false)}
                  className="text-slate-400 hover:text-white px-2 py-1 text-xs bg-slate-900 rounded border border-slate-800"
                >
                  Cerrar ×
                </button>
              </div>

              {/* Workflow steps diagram */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-900">
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                  <span className="text-[9px] uppercase font-bold text-amber-500 tracking-widest block">Fase Inicial</span>
                  <span className="text-xs font-semibold text-slate-200 block mt-0.5">1. Elegir Fecha de Plan.</span>
                  <span className="text-[10px] text-slate-500 block leading-snug mt-1">Establece el día previsto de ingreso físico a las bancas.</span>
                </div>
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                  <span className="text-[9px] uppercase font-bold text-amber-500 tracking-widest block">Fase 2</span>
                  <span className="text-xs font-semibold text-slate-200 block mt-0.5">2. Modelo e Identidad</span>
                  <span className="text-[10px] text-slate-500 block leading-snug mt-1">Filtra catálogo y selecciona combinaciones de colores oficiales.</span>
                </div>
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                  <span className="text-[9px] uppercase font-bold text-amber-500 tracking-widest block">Fase 3</span>
                  <span className="text-xs font-semibold text-slate-200 block mt-0.5">3. Curva de 15 Pares</span>
                  <span className="text-[10px] text-slate-500 block leading-snug mt-1">Especifique tallas exactas del 35 al 46.</span>
                </div>
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                  <span className="text-[9px] uppercase font-bold text-amber-500 tracking-widest block">Fase Final</span>
                  <span className="text-xs font-semibold text-slate-200 block mt-0.5">4. Sello y Rastreabilidad</span>
                  <span className="text-[10px] text-slate-500 block leading-snug mt-1">Sella la órden asignando un ID correlativo irrevocable.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAIN AREA WRAPPER */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          
          {activeTab === "inventory" && (
            /* TAB: Inventory & AI Summary Engine MVP */
            <section className="animate-fade-in" id="section-inventory-mvp">
              <InventoryManager showToast={showToast} />
            </section>
          )}

          {activeTab === "plan" && (
            /* TAB 1 CONTENT: Live Production Planning & Tracking */
            <>
              {/* Statistics Widgets Row */}
              <section id="executive-stats" className="animate-fade-in">
                <StatsDashboard orders={orders} />
              </section>

              {/* Form and Orders View Columns Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Create production form: 5 cols out of 12 */}
                <section className="lg:col-span-12 xl:col-span-5 space-y-4" id="section-creator-form">
                  <OrderForm onSaveOrder={handleSaveOrder} orders={orders} />
                </section>

                {/* List of active orders: 7 cols out of 12 */}
                <section className="lg:col-span-12 xl:col-span-7 space-y-4" id="section-orders-list">
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
                    <div>
                      <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        Planilla General de Producción Activa
                      </h3>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Seguimiento físico de lotes: Corte &rarr; Aparado &rarr; Armado &rarr; Ensuelado &rarr; Acabado.
                      </p>
                    </div>
                    <div className="bg-gray-50 text-gray-600 px-2.5 py-1 rounded-md text-[10px] font-mono leading-none border border-gray-150 shrink-0 font-bold">
                      Registrados: {orders.length}
                    </div>
                  </div>

                  {/* Orders searchable list */}
                  <OrderList 
                    orders={orders} 
                    onUpdateStatus={handleUpdateStatus} 
                    onDeleteOrder={handleDeleteOrder} 
                  />
                </section>

              </div>
            </>
          )}

          {activeTab === "operators" && (
            /* TAB 2 CONTENT: Worker Management & Stage Promotions */
            <section className="animate-fade-in" id="section-operators-management">
              <OperatorAssignment 
                orders={orders}
                workRecords={workRecords}
                operators={operators}
                onRegisterWork={handleRegisterWork}
                onClearRecords={handleClearWorkRecords}
              />
            </section>
          )}

          {activeTab === "payroll" && (
            /* TAB 3 CONTENT: Payroll & Financial Ledger */
            <section className="animate-fade-in" id="section-payroll-management">
              <PayrollManager
                operators={operators}
                workRecords={workRecords}
                payments={payments}
                phaseRates={phaseRates}
                onAddPayment={handleAddPayment}
                onDeletePayment={handleDeletePayment}
                onUpdateRates={handleUpdateRates}
              />
            </section>
          )}

        </main>

        {/* Footer info banner */}
        <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-auto py-8 text-center text-xs text-gray-400 space-y-3 shrink-0">
          <div className="border-t border-gray-200 pt-6">
            <p className="font-semibold text-gray-500">
              CalzaPro ERP • Sistema Profesional de Planificación Ininterrumpida de Calzado.
            </p>
            <p className="text-[10px] text-gray-400 mt-1">
              Todos los algoritmos de dimensionamiento de calzado y curvas cumplen con la Norma de Planta de Calzado de Fábrica.
            </p>
          </div>
          <div className="flex items-center justify-center gap-4 text-[9.5px] font-mono text-gray-405 select-none font-semibold">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Almacén Local de Estado Sincronizado
            </span>
            <span>•</span>
            <span>Auditoría de Operarios Activa</span>
          </div>
        </footer>

      </div>

    </div>
  );
}
