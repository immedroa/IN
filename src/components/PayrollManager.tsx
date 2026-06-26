/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from "react";
import { 
  ClipboardList, 
  DollarSign, 
  User, 
  PlusCircle, 
  Calendar, 
  FileText, 
  TrendingUp, 
  CheckCircle2, 
  ChevronRight, 
  Coins, 
  ChevronLeft, 
  Clock, 
  Briefcase, 
  Receipt,
  Search,
  Filter,
  Trash2,
  Sliders,
  Sparkles,
  Info,
  CalendarCheck
} from "lucide-react";
import { ProductionOrder, ProductionStatus, Operator, WorkRecord, PaymentRecord, PhaseRates } from "../types";

interface PayrollManagerProps {
  operators: Operator[];
  workRecords: WorkRecord[];
  payments: PaymentRecord[];
  phaseRates: PhaseRates;
  onAddPayment: (payment: Omit<PaymentRecord, "id">) => void;
  onDeletePayment: (paymentId: string) => void;
  onUpdateRates: (rates: PhaseRates) => void;
}

export default function PayrollManager({
  operators,
  workRecords,
  payments,
  phaseRates,
  onAddPayment,
  onDeletePayment,
  onUpdateRates
}: PayrollManagerProps) {
  // Local active states
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRateManagerOpen, setIsRateManagerOpen] = useState(false);
  
  // Payment Form local state
  const [payOperatorId, setPayOperatorId] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payReference, setPayReference] = useState("Efectivo");
  const [payNotes, setPayNotes] = useState("");
  const [payDate, setPayDate] = useState(new Date().toISOString().split("T")[0]);

  // Rate override fields (initially read from phaseRates)
  const [tempRates, setTempRates] = useState<PhaseRates>({ ...phaseRates });

  const handleUpdateRatesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRates(tempRates);
    setIsRateManagerOpen(false);
  };

  const handleResetRatesToDefault = () => {
    const defaults: PhaseRates = {
      [ProductionStatus.CUTTING]: 2.00,
      [ProductionStatus.STITCHING]: 6.00,
      [ProductionStatus.LASTING]: 3.00,
      [ProductionStatus.SOLING]: 3.00,
      [ProductionStatus.FINISHED]: 1.50,
      [ProductionStatus.QUEUE]: 0,
      [ProductionStatus.ARCHIVED]: 0
    };
    setTempRates(defaults);
    onUpdateRates(defaults);
  };

  // Safe handler to add payment
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payOperatorId || !payAmount || parseFloat(payAmount) <= 0) return;

    const chosenOp = operators.find(o => o.id === payOperatorId);
    if (!chosenOp) return;

    onAddPayment({
      operatorId: payOperatorId,
      operatorName: chosenOp.name,
      amount: parseFloat(payAmount),
      date: new Date(payDate + "T12:00:00").toISOString(),
      notes: payNotes,
      reference: payReference
    });

    // Reset payment fields
    setPayAmount("");
    setPayNotes("");
    setPayOperatorId("");
  };

  // Quick fill payment form helper
  const handleQuickPay = (operatorId: string, pendingBalance: number) => {
    setPayOperatorId(operatorId);
    setPayAmount(Math.max(0, parseFloat(pendingBalance.toFixed(2))).toString());
  };

  // Calculations for each operator
  const getOperatorFinances = (operatorId: string) => {
    const records = workRecords.filter(r => r.operatorId === operatorId);
    const opPayments = payments.filter(p => p.operatorId === operatorId);

    // Calculate labor value based on phase pricing
    let totalEarned = 0;
    records.forEach(rec => {
      const rate = phaseRates[rec.phase] || 0;
      totalEarned += rec.pairs * rate;
    });

    const totalPaid = opPayments.reduce((sum, p) => sum + p.amount, 0);
    const balance = totalEarned - totalPaid;

    const totalPairs = records.reduce((sum, r) => sum + r.pairs, 0);

    return {
      earned: totalEarned,
      paid: totalPaid,
      balance: balance,
      recordsCount: records.length,
      pairsCount: totalPairs,
      records,
      payments: opPayments
    };
  };

  // General Totals
  const totalFinancials = operators.reduce((acc, op) => {
    const fin = getOperatorFinances(op.id);
    return {
      earned: acc.earned + fin.earned,
      paid: acc.paid + fin.paid,
      balance: acc.balance + fin.balance,
      pairs: acc.pairs + fin.pairsCount,
      actionsCount: acc.actionsCount + fin.recordsCount
    };
  }, { earned: 0, paid: 0, balance: 0, pairs: 0, actionsCount: 0 });

  // Filtered operators list
  const filteredOperatorsList = operators.filter(op => 
    op.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    op.phase.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Selected operator detailed breakdown
  const selectedOpDetail = selectedOperatorId ? operators.find(o => o.id === selectedOperatorId) : null;
  const selectedFinances = selectedOpDetail ? getOperatorFinances(selectedOpDetail.id) : null;

  // Compile detailed statement entries (combines work activity and payments chronologically)
  interface LedgerEntry {
    id: string;
    date: string;
    type: "WORK" | "PAYMENT";
    title: string;
    details: string;
    amount: number; // positive for earned, negative for payments received
    rawEntry: any;
  }

  let ledger: LedgerEntry[] = [];
  if (selectedFinances) {
    selectedFinances.records.forEach(r => {
      const rate = phaseRates[r.phase] || 0;
      const amount = r.pairs * rate;
      ledger.push({
        id: r.id,
        date: r.timestamp,
        type: "WORK",
        title: `Trabajo: Fase ${r.phase}`,
        details: `Lote ${r.orderId} • ${r.pairs} pares de ${r.modelName} (Tarifa: $${rate.toFixed(2)}/par)`,
        amount: amount,
        rawEntry: r
      });
    });

    selectedFinances.payments.forEach(p => {
      ledger.push({
        id: p.id,
        date: p.date,
        type: "PAYMENT",
        title: `Pago Recibido (${p.reference})`,
        details: p.notes ? p.notes : "Firma regular de nómina",
        amount: -p.amount,
        rawEntry: p
      });
    });

    // Sort chronologically
    ledger.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  return (
    <div className="space-y-6 font-sans" id="payroll-manager-section">
      
      {/* Upper Overview Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              NÓMINA Y FINANZAS OPERATIVAS
            </span>
            <h2 className="text-xl font-bold font-display tracking-tight mt-0.5 text-white flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-500" />
              Planilla Semanal y Control de Saldos
            </h2>
            <p className="text-slate-400 text-xs mt-1 max-w-2xl leading-relaxed">
              Planilla de pago automática basada en el rendimiento real de los operarios. Cada lote avanzado genera un crédito automático según las tarifas vigentes por par. Gestione saldos individuales y registre pagos sin esfuerzo.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setTempRates({ ...phaseRates });
                setIsRateManagerOpen(!isRateManagerOpen);
              }}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 hover:border-indigo-500/35 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow"
            >
              <Sliders className="w-4 h-4 text-indigo-400" />
              Ver Tarifas por Fase
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Rate Manager Box */}
      {isRateManagerOpen && (
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl border border-indigo-900/30 p-5 shadow-lg animate-fade-in space-y-4">
          <div className="flex items-center justify-between border-b border-indigo-900/30 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-100">
                Tarifario por Par Procesado (Cargos de Manufactura)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded">
              Ajuste en Tiempo Real
            </span>
          </div>

          <form onSubmit={handleUpdateRatesSubmit} className="space-y-4">
            <p className="text-xs text-slate-300 leading-snug">
              Cada etapa en la cadena de fabricación tiene un costo de mano de obra asignado por par. Modifique a continuación los valores para reflejar las políticas salariales de su taller:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {[
                { phase: ProductionStatus.CUTTING, label: "Corte", color: "border-sky-500/20" },
                { phase: ProductionStatus.STITCHING, label: "Aparado", color: "border-purple-500/20" },
                { phase: ProductionStatus.LASTING, label: "Armado", color: "border-amber-500/20" },
                { phase: ProductionStatus.SOLING, label: "Ensuelado", color: "border-emerald-500/20" },
                { phase: ProductionStatus.FINISHED, label: "Acabado", color: "border-rose-500/20" },
              ].map(({ phase, label, color }) => (
                <div key={phase} className={`bg-slate-950/65 p-3 rounded-xl border ${color} space-y-1.5`}>
                  <label className="block text-[10px] font-bold text-indigo-200 tracking-wider font-mono">
                    {label}
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                      $
                    </span>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0"
                      value={tempRates[phase] || 0}
                      onChange={(e) => setTempRates({
                        ...tempRates,
                        [phase]: parseFloat(e.target.value) || 0
                      })}
                      className="w-full pl-6 pr-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono font-bold text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <span className="text-[9px] text-slate-400 block text-center">por par conducido</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={handleResetRatesToDefault}
                className="text-slate-400 hover:text-white text-xs underline cursor-pointer"
              >
                Restaurar valores de simulación estándar
              </button>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsRateManagerOpen(false)}
                  className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-md"
                >
                  Guardar Tarifario
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Financial KPI Dashboard Widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono block">Costo Mano de Obra</span>
            <b className="text-xl font-mono text-slate-900 block mt-0.5">${totalFinancials.earned.toFixed(2)}</b>
            <span className="text-[9px] text-gray-400 block mt-0.5">{totalFinancials.actionsCount} acciones computadas</span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono block">Desembolso (Pagado)</span>
            <b className="text-xl font-mono text-emerald-750 block mt-0.5">${totalFinancials.paid.toFixed(2)}</b>
            <span className="text-[9px] text-emerald-600 font-medium block mt-0.5">{payments.length} transacciones de caja</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono block">Saldos pendientes</span>
            <b className={`text-xl font-mono block mt-0.5 ${totalFinancials.balance > 0 ? "text-amber-650" : "text-gray-500"}`}>
              ${totalFinancials.balance.toFixed(2)}
            </b>
            <span className="text-[9px] text-gray-400 block mt-0.5">Saldo neto acumulado taller</span>
          </div>
          <div className={`p-3 rounded-xl ${totalFinancials.balance > 0 ? "bg-amber-50 text-amber-655" : "bg-gray-150 text-gray-500"}`}>
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono block">Pares Procesados</span>
            <b className="text-xl font-mono text-indigo-900 block mt-0.5">{totalFinancials.pairs} p</b>
            <span className="text-[9px] text-indigo-500 font-medium block mt-0.5">Volumen total auditado</span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Main Content Layout Block: Table (8 cols), Quick Form (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Block: Weekly Sheet (Table) - 8 cols on XL */}
        <div className="xl:col-span-8 bg-white border border-gray-200 rounded-2xl shadow-3xs p-5 space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-indigo-600" />
                Matriz de Liquidación y Rendimiento Laboral
              </h3>
              <p className="text-[11px] text-gray-550 mt-0.5">
                Encuentre saldos calculados de forma segura restando lo devengado menos los abonos.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Filtrar operarios..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs bg-gray-50 rounded-lg px-2.5 py-1.5 w-full sm:w-44 text-gray-800 placeholder-gray-400 border border-gray-250 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-600">
              <thead>
                <tr className="bg-slate-100 text-gray-700 uppercase text-[9px] font-bold tracking-wider border-b border-gray-200">
                  <th className="py-3 px-3">Trabajador Especializado</th>
                  <th className="py-3 px-2 text-center">Tareas</th>
                  <th className="py-3 px-2 text-center">Pares Proc.</th>
                  <th className="py-3 px-3 text-right">Devengado ($)</th>
                  <th className="py-3 px-3 text-right">Pagado ($)</th>
                  <th className="py-3 px-3 text-right">Saldo Pendiente</th>
                  <th className="py-3 px-3 rounded-r-lg text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOperatorsList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400 italic">
                      No se encontraron operarios con el filtro actual.
                    </td>
                  </tr>
                ) : (
                  filteredOperatorsList.map((op) => {
                    const fin = getOperatorFinances(op.id);
                    const isSelected = selectedOperatorId === op.id;

                    return (
                      <tr 
                        key={op.id}
                        onClick={() => setSelectedOperatorId(isSelected ? "" : op.id)}
                        className={`hover:bg-slate-50/70 transition-colors cursor-pointer ${
                          isSelected ? "bg-indigo-50/40" : ""
                        }`}
                      >
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-sm border shadow-3xs select-none">
                              {op.avatar}
                            </span>
                            <div>
                              <b className="text-gray-900 block font-sans text-xs">{op.name}</b>
                              <span className="text-[10px] text-gray-400 font-semibold">{op.phase}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-2 text-center font-mono text-gray-800">
                          {fin.recordsCount}u
                        </td>

                        <td className="py-3 px-2 text-center font-mono text-slate-800 font-bold">
                          {fin.pairsCount}p
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-gray-950">
                          ${fin.earned.toFixed(2)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono text-emerald-700">
                          ${fin.paid.toFixed(2)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono">
                          <span className={`inline-block font-bold px-1.5 py-0.5 rounded text-[11px] ${
                            fin.balance > 0 
                              ? "bg-amber-50 text-amber-700 border border-amber-200/55" 
                              : fin.balance < 0 
                                ? "bg-rose-50 text-rose-700 border border-rose-200/55"
                                : "bg-gray-100 text-gray-500"
                          }`}>
                            ${fin.balance.toFixed(2)}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickPay(op.id, fin.balance)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold flex items-center gap-0.5 cursor-pointer shadow-3xs hover:scale-102 active:scale-98"
                              title="Carga monto pendiente en la boleta de egreso"
                            >
                              <DollarSign className="w-2.5 h-2.5" />
                              Pagar
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelectedOperatorId(isSelected ? "" : op.id)}
                              className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-0.5 border cursor-pointer ${
                                isSelected 
                                  ? "bg-indigo-600 text-white border-indigo-600" 
                                  : "bg-white hover:bg-gray-50 text-gray-700 border-gray-250"
                              }`}
                            >
                              Ficha
                              <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? "rotate-90" : ""}`} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/40 text-[11px] text-amber-800 flex items-start gap-2 max-w-full">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-pulse" />
            <p className="leading-snug">
              <strong>Fórmula de saldo:</strong> Cada vez que se registra un avance de estación para un lote de producción, se calcula el crédito de fabricación asignando: <code>Costo de mano de obra = Pares × Tarifa de Fase</code>. Registre anticipos o pagos regulares en la sección derecha para actualizar el balance del artesano.
            </p>
          </div>

        </div>

        {/* Right Block: Pay Assign Panel - 4 cols on XL */}
        <div className="xl:col-span-4 space-y-6">
          
          {/* Card: Registrar Pago (Asignar Pagos) */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-3xs p-5 space-y-4">
            
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <span className="p-1.5 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-600">
                <DollarSign className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">
                  Boleta de Egreso y Pago
                </h3>
                <p className="text-[11px] text-gray-500">
                  Liquidar haberes o emitir adelantos de caja chica
                </p>
              </div>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-3.5">
              
              {/* Operator Dropdown Selector */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Artesano Beneficiario:
                </label>
                <select
                  required
                  value={payOperatorId}
                  onChange={(e) => setPayOperatorId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs bg-gray-50 hover:bg-white text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 font-semibold"
                >
                  <option value="">-- ELIJA EL TRABAJADOR --</option>
                  {operators.map((op) => {
                    const finances = getOperatorFinances(op.id);
                    return (
                      <option key={op.id} value={op.id}>
                        {op.avatar} {op.name} (Sueldo Pendiente: ${finances.balance.toFixed(2)})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Amount Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    Monto a Liquidar:
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      $
                    </span>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      className="w-full pl-6 pr-3 py-2 border border-gray-300 rounded-xl text-xs bg-white text-gray-800 font-mono font-bold focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    Fecha de Pago:
                  </label>
                  <input
                    required
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-xl text-xs text-gray-850 font-semibold focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Payment Method Option */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Método de Desembolso / Referencia:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {["Efectivo", "Transferencia", "Beca/Vale"].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPayReference(method)}
                      className={`py-1.5 px-2 text-[10px] font-bold rounded-lg border text-center transition-all cursor-pointer ${
                        payReference === method
                          ? "bg-emerald-600 border-emerald-600 text-white shadow-3xs"
                          : "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-600"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Detalles / Notas del Movimiento:
                </label>
                <input
                  type="text"
                  placeholder="Ej: Pago de planilla semanal, adelanto..."
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Action Submit */}
              <button
                type="submit"
                disabled={!payOperatorId || !payAmount || parseFloat(payAmount) <= 0}
                className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  payOperatorId && payAmount && parseFloat(payAmount) > 0
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer hover:scale-101 active:scale-99 shadow"
                    : "bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                <PlusCircle className="w-4 h-4 text-emerald-200 animate-pulse" />
                Registrar Desembolso de Caja
              </button>

            </form>
          </div>

          {/* Quick instructions block */}
          <div className="bg-slate-950 text-slate-300 rounded-2xl p-4 text-xs space-y-2 border border-slate-900 shadow-sm">
            <h4 className="text-white font-bold flex items-center gap-1.5">
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
              Saldos en Tiempo Real
            </h4>
            <div className="space-y-1 leading-relaxed text-[11px] text-slate-400">
              <p>
                Al presionar <span className="text-emerald-400 font-bold">Pagar</span> en cualquier fila de la planilla semanal, los campos de esta boleta se completarán con el monto exacto para dejar el balance en cero.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Detail Block: Worker Interactive Account Statement Drawer */}
      {selectedOpDetail && selectedFinances && (
        <div className="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in ring-2 ring-indigo-500/20">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-150 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-slate-900 text-amber-500 flex items-center justify-center text-2xl select-none shadow">
                {selectedOpDetail.avatar}
              </div>
              <div>
                <span className="text-indigo-650 text-[10px] font-bold uppercase tracking-wider font-mono">
                  HISTORIAL Y BALANCE DE TRABAJADOR
                </span>
                <h3 className="text-sm font-bold text-gray-900 uppercase">
                  {selectedOpDetail.name} — Especialista de {selectedOpDetail.phase}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs">
              <div className="bg-gray-50 border px-3 py-1.5 rounded-xl text-center">
                <span className="text-[10px] text-gray-400 block font-sans">Acumulado</span>
                <b className="text-gray-900">${selectedFinances.earned.toFixed(2)}</b>
              </div>
              <div className="bg-gray-50 border px-3 py-1.5 rounded-xl text-center">
                <span className="text-[10px] text-gray-400 block font-sans">Retirado</span>
                <b className="text-emerald-700">${selectedFinances.paid.toFixed(2)}</b>
              </div>
              <div className={`border px-3 py-1.5 rounded-xl text-center font-bold shadow-3xs ${
                selectedFinances.balance > 0 ? "bg-amber-50 border-amber-200 text-amber-700" : "bg-gray-100 border-gray-200 text-gray-600"
              }`}>
                <span className="text-[10px] text-gray-400 block font-sans">Saldo Actual</span>
                <b>${selectedFinances.balance.toFixed(2)}</b>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-widest flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-500" />
                Libro Mayor de Transacciones / Contabilidad de Operación
              </h4>
              <span className="text-[10px] text-slate-400 font-mono">
                {ledger.length === 0 ? "Sin transacciones este período" : `${ledger.length} registros cronológicos`}
              </span>
            </div>

            {ledger.length === 0 ? (
              <div className="bg-gray-50 border border-dashed rounded-xl py-8 text-center text-gray-450 italic text-xs">
                No hay actividades de manufactura ni consignaciones de pago registradas para {selectedOpDetail.name} en esta sesión.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-[11px] text-gray-600">
                  <thead>
                    <tr className="bg-slate-900 text-white uppercase text-[9px] font-bold tracking-wider">
                      <th className="py-2 px-3 rounded-l-lg">Sello de Tiempo</th>
                      <th className="py-2 px-3">Clasificación</th>
                      <th className="py-2 px-3">Descripción de Movimiento</th>
                      <th className="py-2 px-3 text-right">Crédito (A favor)</th>
                      <th className="py-2 px-3 text-right">Débito (Cobrado)</th>
                      <th className="py-2 px-3 rounded-r-lg text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {ledger.slice().reverse().map((entry) => (
                      <tr 
                        key={entry.id} 
                        className={`hover:bg-slate-50 transition-colors ${
                          entry.type === "PAYMENT" ? "bg-emerald-500/5" : ""
                        }`}
                      >
                        <td className="py-2 px-3 text-gray-450 whitespace-nowrap">
                          {new Date(entry.date).toLocaleString("es-ES", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                        
                        <td className="py-2 px-3 font-sans">
                          {entry.type === "WORK" ? (
                            <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-800 font-bold px-1.5 py-0.5 rounded text-[9px] border border-indigo-150">
                              <Briefcase className="w-2.5 h-2.5" />
                              Trabajo Devengado
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-850 font-bold px-1.5 py-0.5 rounded text-[9px] border border-emerald-150">
                              <DollarSign className="w-2.5 h-2.5" />
                              Remuneración
                            </span>
                          )}
                        </td>

                        <td className="py-2 px-3 font-sans text-gray-700 max-w-xs truncate">
                          {entry.details}
                        </td>

                        <td className="py-2 px-3 text-right font-bold text-gray-900">
                          {entry.type === "WORK" ? `+$${entry.amount.toFixed(2)}` : "—"}
                        </td>

                        <td className="py-2 px-3 text-right font-bold text-emerald-700">
                          {entry.type === "PAYMENT" ? `-$${Math.abs(entry.amount).toFixed(2)}` : "—"}
                        </td>

                        <td className="py-2 px-3 text-right">
                          {entry.type === "PAYMENT" ? (
                            <button
                              type="button"
                              onClick={() => onDeletePayment(entry.id)}
                              className="p-1 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Anular pago e incrementar deuda del balance"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-[10px] text-gray-300 italic">Auditado</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedOperatorId("")}
                className="px-3 py-1 bg-gray-150 hover:bg-gray-250 text-gray-750 text-[11px] rounded-lg cursor-pointer font-bold"
              >
                Cerrar Detalle de Trabajador
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
