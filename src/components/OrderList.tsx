/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Search, 
  ChevronRight, 
  Play, 
  CheckCircle, 
  Trash2, 
  Calendar,
  FileSpreadsheet,
  AlertCircle,
  SlidersHorizontal,
  ChevronDown,
  Layers,
  Palette,
  LayoutGrid,
  CalendarDays,
  Columns,
  Archive,
  ArrowRight,
  Info
} from "lucide-react";
import { ProductionOrder, ProductionStatus } from "../types";
import { AVAILABLE_SIZES, SHOE_MODELS, SHOE_COLORS } from "../constants";

interface OrderListProps {
  orders: ProductionOrder[];
  onUpdateStatus: (orderId: string, newStatus: ProductionStatus) => void;
  onDeleteOrder: (orderId: string) => void;
}

interface WeekRange {
  key: string; // YYYY-WN
  label: string; // "Semana del Lunes XX al Sábado YY (YYYY)"
  mondayDateStr: string;
  saturdayDateStr: string;
}

// Safely map any date YYYY-MM-DD to its Monday-to-Saturday factory week range
function getWeekRange(dateStr: string): WeekRange {
  const parts = dateStr.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  
  const dateObj = new Date(year, month, day, 12, 0, 0); // avoid local timezone rolling
  const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  
  // Diff to find Monday (Day 1)
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(dateObj.getTime() + offsetToMonday * 24 * 60 * 60 * 1000);
  
  // Saturday is Monday + 5 days
  const saturday = new Date(monday.getTime() + 5 * 24 * 60 * 60 * 1000);
  
  const formatDateStr = (d: Date) => {
    const yStr = d.getFullYear();
    const mStr = String(d.getMonth() + 1).padStart(2, '0');
    const dStr = String(d.getDate()).padStart(2, '0');
    return `${yStr}-${mStr}-${dStr}`;
  };
  
  const mondayFormatted = formatDateStr(monday);
  const saturdayFormatted = formatDateStr(saturday);
  
  const optionsShort: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  const mondayText = monday.toLocaleDateString("es-ES", optionsShort);
  const saturdayText = saturday.toLocaleDateString("es-ES", optionsShort);
  const yearLabel = monday.getFullYear();
  
  // Calculate ISO week number
  const dateCopy = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate());
  dateCopy.setDate(dateCopy.getDate() + 4 - (dateCopy.getDay() || 7));
  const yearStart = new Date(dateCopy.getFullYear(), 0, 1);
  const weekNum = Math.ceil((((dateCopy.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  
  const key = `${year}-W${String(weekNum).padStart(2, '0')}`;
  const label = `Semana ${weekNum} (Lunes ${mondayText} al Sábado ${saturdayText} de ${yearLabel})`;
  
  return {
    key,
    label,
    mondayDateStr: mondayFormatted,
    saturdayDateStr: saturdayFormatted,
  };
}

export default function OrderList({ orders, onUpdateStatus, onDeleteOrder }: OrderListProps) {
  // Inline deletion safety confirmation tracking
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  // Group views: "all" (Todo Seguido) | "weeks" (Por Semanas)
  const [viewMode, setViewMode] = useState<"all" | "weeks">("weeks");
  
  // Layout representation: "board" (Visual Kanban) | "table" (ERP Grid Table) | "cards" (Fichas de Detalle)
  const [layoutMode, setLayoutMode] = useState<"board" | "table" | "cards">("table");

  // Basic search term
  const [searchTerm, setSearchTerm] = useState("");
  
  // Filter States
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("All");
  const [selectedModelFilter, setSelectedModelFilter] = useState<string>("All");
  const [selectedColorFilter, setSelectedColorFilter] = useState<string>("All");
  
  // Week sub-filter (for "weeks" viewMode)
  const [selectedWeekFilter, setSelectedWeekFilter] = useState<string>("All");

  // Sorting
  const [sortBy, setSortBy] = useState<"createdAt" | "totalPairs" | "date">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Track expanded cards in grid mode
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Status configuration definitions
  const getStatusConfig = (status: ProductionStatus) => {
    switch (status) {
      case ProductionStatus.QUEUE:
        return {
          bg: "bg-blue-50 text-blue-700 border-blue-200",
          dots: "bg-blue-500",
          next: ProductionStatus.CUTTING,
          nextLabel: "Fase Corte",
          label: "En Cola",
          colorClass: "text-blue-600"
        };
      case ProductionStatus.CUTTING:
        return {
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          dots: "bg-amber-500",
          next: ProductionStatus.STITCHING,
          nextLabel: "Fase Aparado",
          label: "Corte",
          colorClass: "text-amber-600"
        };
      case ProductionStatus.STITCHING:
        return {
          bg: "bg-orange-50 text-orange-700 border-orange-200",
          dots: "bg-orange-500",
          next: ProductionStatus.LASTING,
          nextLabel: "Fase Armado",
          label: "Aparado",
          colorClass: "text-orange-600"
        };
      case ProductionStatus.LASTING:
        return {
          bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
          dots: "bg-indigo-500",
          next: ProductionStatus.SOLING,
          nextLabel: "Fase Ensuelado",
          label: "Armado",
          colorClass: "text-indigo-600"
        };
      case ProductionStatus.SOLING:
        return {
          bg: "bg-purple-50 text-purple-700 border-purple-200",
          dots: "bg-purple-500",
          next: ProductionStatus.FINISHED,
          nextLabel: "Fase Acabado",
          label: "Ensuelado",
          colorClass: "text-purple-600"
        };
      case ProductionStatus.FINISHED:
        return {
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          dots: "bg-emerald-500",
          next: ProductionStatus.ARCHIVED,
          nextLabel: "Archivar Lote",
          label: "Acabado (alistado)",
          colorClass: "text-emerald-600"
        };
      case ProductionStatus.ARCHIVED:
        return {
          bg: "bg-gray-100 text-gray-650 border-gray-300",
          dots: "bg-gray-400",
          next: null,
          nextLabel: "",
          label: "Archivado",
          colorClass: "text-gray-500"
        };
    }
  };

  const getPriorityConfig = (priority: "Baja" | "Media" | "Alta") => {
    switch (priority) {
      case "Alta":
        return "bg-rose-50 text-rose-700 border-rose-200 font-bold";
      case "Media":
        return "bg-amber-50 text-amber-700 border-amber-200 font-medium";
      case "Baja":
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  // Compile list of unique weeks dynamically present in orders
  const availableWeeks = Array.from(new Set(orders.map((o) => {
    const range = getWeekRange(o.date);
    return JSON.stringify({ key: range.key, label: range.label });
  }))).map((jsonStr) => JSON.parse(jsonStr) as { key: string; label: string })
      .sort((a, b) => b.key.localeCompare(a.key)); // Newest first

  // Apply filters: Search + Status + PRODUCT filters (Model & Color)
  const filteredOrders = orders.filter((order) => {
    // 1. Search term check
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.modelName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.colorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.notes && order.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    // 2. Status filter check (Skip if we select a specific column inside board view)
    const matchesStatus = 
      selectedStatusFilter === "All" || 
      order.status === selectedStatusFilter;

    // 3. Product Model filter check
    const matchesModel =
      selectedModelFilter === "All" ||
      order.modelId === selectedModelFilter;

    // 4. Product Color filter check
    const matchesColor =
      selectedColorFilter === "All" ||
      order.colorId === selectedColorFilter;

    return matchesSearch && matchesStatus && matchesModel && matchesColor;
  });

  // Apply week scope if in "weeks" mode
  const finalOrders = filteredOrders.filter((order) => {
    if (viewMode === "weeks" && selectedWeekFilter !== "All") {
      const range = getWeekRange(order.date);
      return range.key === selectedWeekFilter;
    }
    return true;
  });

  // Apply sorting
  const sortedOrders = [...finalOrders].sort((a, b) => {
    let returnVal = 0;
    if (sortBy === "createdAt") {
      returnVal = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else if (sortBy === "totalPairs") {
      returnVal = a.totalPairs - b.totalPairs;
    } else if (sortBy === "date") {
      returnVal = a.date.localeCompare(b.date);
    }
    return sortOrder === "desc" ? -returnVal : returnVal;
  });

  const toggleSort = (field: "createdAt" | "totalPairs" | "date") => {
    if (sortBy === field) {
      setSortOrder(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Group by week helper
  const getGroupedOrdersByWeek = () => {
    const grouped: { [weekKey: string]: { label: string; start: string; items: typeof sortedOrders } } = {};
    
    sortedOrders.forEach((order) => {
      const range = getWeekRange(order.date);
      if (!grouped[range.key]) {
        grouped[range.key] = {
          label: range.label,
          start: range.mondayDateStr,
          items: []
        };
      }
      grouped[range.key].items.push(order);
    });

    return Object.keys(grouped)
      .map(key => ({ key, ...grouped[key] }))
      .sort((a, b) => b.key.localeCompare(a.key));
  };

  // RENDER METHOD 1: Clean Detailed Cards (Optimized layout)
  const renderOrderCard = (order: ProductionOrder) => {
    const statusConf = getStatusConfig(order.status);
    const isExpanded = expandedId === order.id;
    
    return (
      <div 
        key={order.id}
        id={`order-item-${order.id}`}
        className="bg-white border border-gray-200 rounded-2xl shadow-3xs hover:border-amber-500/30 transition-all duration-200"
      >
        <div className="px-4.5 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-gray-100">
          {/* Tracking Code & Priority */}
          <div className="space-y-1">
            <div className="flex items-center flex-wrap gap-2">
              <span className="font-mono text-xs font-bold text-slate-800 px-2 py-0.5 bg-gray-100 border border-gray-250 rounded-md select-all">
                {order.id}
              </span>
              <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full border ${getPriorityConfig(order.priority)}`}>
                {order.priority}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>Línea Planificada:</span>
              <span className="font-semibold text-gray-700">{order.date}</span>
            </div>
          </div>

          {/* Model and Color badge */}
          <div className="flex items-center gap-2.5">
            <div 
              className="w-5 h-5 rounded-full border border-gray-300 shadow-3xs shrink-0" 
              style={{ backgroundColor: order.colorHex }}
              title={order.colorName}
            />
            <div>
              <h4 className="text-xs font-bold text-gray-800 leading-tight">
                {order.modelName}
              </h4>
              <p className="text-[10px] text-gray-500 mt-0.5">
                Color: {order.colorName}
              </p>
            </div>
          </div>

          {/* Quantities Total */}
          <div className="min-w-[80px]">
            <span className={`text-lg font-bold font-mono tracking-tight block ${
              order.totalPairs === 15 ? "text-amber-600" : "text-gray-900"
            }`}>
              {order.totalPairs} Pares
            </span>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block leading-none">
              {order.totalPairs === 15 ? "Lote Estándar" : "Lote Especial"}
            </span>
          </div>

          {/* Controls & Status Progress */}
          <div className="flex items-center gap-2.5 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 justify-between md:justify-end">
            <div className={`px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${statusConf.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${statusConf.dots} animate-pulse`} />
              {statusConf.label}
            </div>

            {statusConf.next && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, statusConf.next!)}
                className="px-3 py-1 bg-slate-900 hover:bg-amber-600 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer hover:shadow-xs"
              >
                <span>Siguiente: {statusConf.nextLabel}</span>
                <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
              </button>
            )}

            {/* Delete button */}
            {confirmingId === order.id ? (
              <div className="flex items-center gap-1 bg-rose-550/10 border border-rose-200 rounded-lg p-0.5">
                <span className="text-[9px] font-bold text-rose-700 px-1 hover:cursor-default">¿Firma?</span>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteOrder(order.id);
                    setConfirmingId(null);
                  }}
                  className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white text-[9px] font-bold rounded-md"
                >
                  Sí
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingId(null)}
                  className="px-1.5 py-0.5 bg-gray-200 text-gray-700 text-[9px] font-bold rounded-md"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingId(order.id)}
                className="p-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-105 border border-rose-150 text-rose-600 rounded-md transition-all cursor-pointer"
                title="Eliminar lote"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Sizes breakdown row */}
        <div className="px-4.5 py-3.5 bg-gray-50/50 rounded-b-2xl border-t border-gray-100">
          <div className="flex flex-col lg:flex-row gap-3.5 justify-between items-start">
            <div className="w-full lg:flex-1">
              <span className="text-[9px] font-bold uppercase text-gray-400 tracking-wider block mb-1.5">
                Distribución de Calzado (Tallas 35 a 46):
              </span>
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                {AVAILABLE_SIZES.map((size) => {
                  const val = order.sizes[size] || 0;
                  return (
                    <div 
                      key={size}
                      className={`border rounded-lg text-center py-1 font-mono transition-all ${
                        val > 0 
                          ? "bg-amber-500/10 border-amber-500/30 text-amber-950 font-bold" 
                          : "bg-white border-gray-150 text-gray-300"
                      }`}
                    >
                      <div className="text-[8px] text-gray-400 font-sans leading-none">T{size}</div>
                      <div className="text-xs leading-none mt-1">{val > 0 ? val : "-"}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {order.notes && (
              <div className="p-2.5 bg-amber-500/5 border border-amber-500/10 rounded-xl text-xs text-gray-700 max-w-xs self-stretch flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <p className="italic leading-tight">"{order.notes}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // RENDER METHOD 2: High-Density ERP Table (Perfect for fast PC logs)
  const renderERPTable = () => {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl overflow-x-auto shadow-3xs" id="erp-planilla-table-container">
        <table className="w-full text-left border-collapse table-auto">
          <thead>
            <tr className="bg-slate-900 text-white border-b border-slate-950 text-[10px] font-bold uppercase tracking-wider">
              <th className="py-3 px-3.5 text-center min-w-[70px]">Lote ID</th>
              <th className="py-3 px-3">Fecha Plan.</th>
              <th className="py-3 px-3 text-center">Prioridad</th>
              <th className="py-3 px-3">Modelo / Color</th>
              <th className="py-3 px-3">Curva de Tallas (Con pares planificados)</th>
              <th className="py-3 px-3 text-center">Total</th>
              <th className="py-3 px-3 text-center">Fase Actual</th>
              <th className="py-3 px-3 text-right">Acción de Avance</th>
              <th className="py-3 px-3 text-center">Borrar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {sortedOrders.map((order) => {
              const statusConf = getStatusConfig(order.status);
              return (
                <tr 
                  key={order.id} 
                  className="hover:bg-slate-50/50 transition-all group border-b border-gray-50"
                  id={`table-row-${order.id}`}
                >
                  {/* ID Sello */}
                  <td className="py-2.5 px-3.5 text-center font-mono font-bold text-gray-900 group-hover:text-amber-600 transition-colors">
                    <span className="p-1 px-1.5 bg-gray-100 border border-gray-200 rounded text-[11px] select-all">
                      {order.id}
                    </span>
                  </td>

                  {/* Fecha Planificación */}
                  <td className="py-2.5 px-3 whitespace-nowrap text-gray-650 font-medium">
                    {order.date}
                  </td>

                  {/* Prioridad */}
                  <td className="py-2.5 px-3 text-center">
                    <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider rounded-md border ${getPriorityConfig(order.priority)}`}>
                      {order.priority}
                    </span>
                  </td>

                  {/* Producto - Modelo & Color */}
                  <td className="py-2.5 px-3 min-w-[155px]">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-3 h-3 rounded-full border border-gray-300 shadow-3xs shrink-0" 
                        style={{ backgroundColor: order.colorHex }}
                      />
                      <div className="truncate">
                        <div className="font-bold text-slate-800 leading-tight truncate">{order.modelName}</div>
                        <div className="text-[10px] text-gray-500 font-medium mt-0.5 truncate">{order.colorName}</div>
                      </div>
                    </div>
                  </td>

                  {/* Curva de talle de 35 a 46 */}
                  <td className="py-2.5 px-3 max-w-[340px]">
                    <div className="flex flex-wrap gap-1">
                      {AVAILABLE_SIZES.map((size) => {
                        const val = order.sizes[size] || 0;
                        if (val === 0) return null;
                        return (
                          <span 
                            key={size}
                            className="inline-flex items-center gap-0.5 bg-amber-500/10 text-amber-955 border border-amber-500/20 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium"
                            title={`Talla ${size}: ${val} pares`}
                          >
                            <span className="text-[8px] text-amber-600 font-sans font-bold">T</span>{size}
                            <b className="text-amber-800 ml-0.5">:{val}p</b>
                          </span>
                        );
                      })}
                      {AVAILABLE_SIZES.every(s => (order.sizes[s] || 0) === 0) && (
                        <span className="text-gray-400 italic text-[11px]">Curva sin asignar</span>
                      )}
                    </div>
                  </td>

                  {/* Total Pares */}
                  <td className="py-2.5 px-3 text-center font-mono font-bold bg-amber-500/[0.01]">
                    <span className={`text-xs inline-block px-1.5 py-0.5 rounded-md ${
                      order.totalPairs === 15 ? "text-amber-700 bg-amber-550/5 border border-amber-500/10" : "text-gray-800"
                    }`}>
                      {order.totalPairs}p
                    </span>
                  </td>

                  {/* Badge de Fase de Taller */}
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-semibold border inline-flex items-center gap-1 leading-none ${statusConf.bg}`}>
                      <span className={`w-1 h-1 rounded-full ${statusConf.dots} animate-pulse`} />
                      {statusConf.label}
                    </span>
                  </td>

                  {/* Operational Fast Next Step Buttons */}
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    {statusConf.next ? (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(order.id, statusConf.next!)}
                        className="px-2 py-1 bg-slate-900 border border-slate-900 hover:bg-amber-600 hover:border-amber-600 text-white text-[10.5px] font-bold rounded-lg inline-flex items-center gap-1 transition-all cursor-pointer shadow-3xs"
                        title={`Avanzar a ${statusConf.next}`}
                      >
                        <span>Avanzar</span>
                        <ArrowRight className="w-3 h-3 text-amber-400 stroke-[3]" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-medium italic block pr-2">Sello Finalizado</span>
                    )}
                  </td>

                  {/* Eliminar fila */}
                  <td className="py-2.5 px-3 text-center">
                    {confirmingId === order.id ? (
                      <div className="flex items-center gap-1 justify-center bg-rose-50 border border-rose-200 rounded p-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteOrder(order.id);
                            setConfirmingId(null);
                          }}
                          className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-700 text-white text-[9px] font-mono rounded"
                        >
                          SÍ
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingId(null)}
                          className="px-1.5 py-0.5 bg-gray-200 text-gray-700 text-[9px] font-mono rounded"
                        >
                          NO
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmingId(order.id)}
                        className="p-1 hover:bg-rose-50 text-rose-550 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                        title="Eliminar lote de la planificación"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  // RENDER METHOD 3: Factory Visual Flow Columns (Kanban Board of Stages)
  const renderVisualBoard = () => {
    // We map active production stages to show columns
    const BOARD_COLUMNS = [
      { status: ProductionStatus.QUEUE, label: "En Cola", bg: "bg-blue-50/40", border: "border-blue-200", dot: "bg-blue-500", text: "text-blue-800" },
      { status: ProductionStatus.CUTTING, label: "Corte", bg: "bg-amber-50/40", border: "border-amber-200", dot: "bg-amber-500", text: "text-amber-800" },
      { status: ProductionStatus.STITCHING, label: "Aparado", bg: "bg-orange-50/40", border: "border-orange-200", dot: "bg-orange-500", text: "text-orange-850" },
      { status: ProductionStatus.LASTING, label: "Armado", bg: "bg-indigo-50/40", border: "border-indigo-200", dot: "bg-indigo-500", text: "text-indigo-800" },
      { status: ProductionStatus.SOLING, label: "Ensuelado", bg: "bg-purple-50/40", border: "border-purple-200", dot: "bg-purple-500", text: "text-purple-800" },
      { status: ProductionStatus.FINISHED, label: "Acabado (alistado)", bg: "bg-emerald-550/5", border: "border-emerald-350/50", dot: "bg-emerald-500", text: "text-emerald-800" },
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3.5 items-start" id="factory-visual-columns">
        {BOARD_COLUMNS.map((col) => {
          const colOrders = sortedOrders.filter(o => o.status === col.status);
          const colPairs = colOrders.reduce((sum, o) => sum + o.totalPairs, 0);

          return (
            <div 
              key={col.status} 
              className={`rounded-2xl border ${col.border} ${col.bg} p-3 flex flex-col min-h-[300px] xl:min-h-[480px]`}
            >
              {/* Header column */}
              <div className="flex items-center justify-between border-b border-gray-200/50 pb-2 mb-2.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 ${col.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                  {col.label}
                </span>
                <span className="bg-white border border-gray-250 text-[10px] font-bold text-gray-650 px-1.5 py-0.5 rounded-md font-mono shrink-0">
                  {colPairs} p.
                </span>
              </div>

              {/* Counts */}
              <span className="text-[10px] text-gray-400 font-semibold mb-3 tracking-wide block uppercase font-mono">
                Lotes: {colOrders.length} Unidad(es)
              </span>

              {/* Items card bundle */}
              <div className="space-y-2 flex-grow overflow-y-auto max-h-[450px] pr-1 scrollbar">
                {colOrders.map((order) => {
                  const statusConf = getStatusConfig(order.status);
                  return (
                    <div 
                      key={order.id}
                      className="bg-white border border-gray-200 hover:border-amber-500/25 rounded-xl p-3 shadow-3xs transition-all flex flex-col justify-between hover:translate-y-[-1px]"
                    >
                      {/* Top Code Line */}
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-[10.5px] font-bold text-slate-800 select-all p-0.5 px-1 bg-gray-50 border border-gray-200 rounded">
                          {order.id}
                        </span>
                        <span className={`text-[8.5px] font-mono font-bold uppercase px-1 rounded-sm border ${
                          order.priority === "Alta" ? "bg-rose-50 border-rose-200 text-rose-600" : "bg-gray-50 text-gray-500"
                        }`}>
                          {order.priority}
                        </span>
                      </div>

                      {/* Model metadata & Color circle */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <span 
                          className="w-2.5 h-2.5 rounded-full border border-gray-300 shadow-3xs shrink-0" 
                          style={{ backgroundColor: order.colorHex }}
                          title={order.colorName}
                        />
                        <div className="truncate">
                          <p className="text-[11px] font-semibold text-slate-800 leading-tight truncate">{order.modelName.split(" ")[0]}</p>
                          <p className="text-[9px] text-slate-400 font-semibold leading-none truncate mt-0.5">{order.colorName}</p>
                        </div>
                      </div>

                      {/* Sizes quick indicator bubble list */}
                      <div className="flex flex-wrap gap-0.5 mb-2 pt-1.5 border-t border-gray-50">
                        {AVAILABLE_SIZES.filter(s => (order.sizes[s] || 0) > 0).slice(0, 3).map(s => (
                          <span key={s} className="bg-gray-50 text-[9px] text-gray-400 rounded-sm font-mono px-0.5 border border-gray-100">
                            T{s}:{order.sizes[s]}
                          </span>
                        ))}
                        {AVAILABLE_SIZES.filter(s => (order.sizes[s] || 0) > 0).length > 3 && (
                          <span className="bg-gray-105 text-[8px] text-gray-505 rounded-sm font-semibold px-0.5">
                            +{AVAILABLE_SIZES.filter(s => (order.sizes[s] || 0) > 0).length - 3}
                          </span>
                        )}
                      </div>

                      {/* Bottom row summary + Progression trigger */}
                      <div className="flex items-center justify-between mt-1 pt-2 border-t border-dashed border-gray-100 gap-1.5">
                        <span className="text-xs font-bold font-mono text-amber-650 shrink-0">
                          {order.totalPairs} Pares
                        </span>

                        <div className="flex items-center gap-1">
                          {/* Fast next step arrow click */}
                          {statusConf.next ? (
                            <button
                              type="button"
                              onClick={() => onUpdateStatus(order.id, statusConf.next!)}
                              className="p-1 bg-amber-500/10 hover:bg-amber-650 text-amber-700 hover:text-white rounded-md transition-all cursor-pointer border border-amber-500/20"
                              title={`Avanzar a: ${statusConf.nextLabel}`}
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-[8px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-1 py-0.5 rounded uppercase font-bold tracking-widest font-mono">OK</span>
                          )}

                          {confirmingId === order.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteOrder(order.id);
                                setConfirmingId(null);
                              }}
                              className="p-1 bg-rose-600 hover:bg-rose-700 text-white rounded-md"
                              title="Confirmar eliminación permanente"
                            >
                              ✓
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmingId(order.id)}
                              className="p-1 hover:bg-rose-50 text-rose-500 border border-gray-100 rounded-md hover:border-rose-100 "
                              title="Borrar lote"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                          {confirmingId === order.id && (
                            <button
                              type="button"
                              onClick={() => setConfirmingId(null)}
                              className="text-[9px] text-gray-500 font-bold px-1"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {colOrders.length === 0 && (
                  <div className="border border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-[10px] italic flex flex-col items-center justify-center py-10">
                    <span>Libre</span>
                    <span>Sin carga asignada</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4 font-sans" id="order-list-section">
      
      {/* 2-tier switcher header bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center bg-slate-900 p-2 rounded-2xl border border-slate-805 shadow-sm">
        
        {/* Tier A: Scope navigation */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setViewMode("weeks");
              setSelectedWeekFilter("All");
            }}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === "weeks"
                ? "bg-amber-600 text-white shadow-xs font-bold"
                : "text-slate-450 hover:text-white"
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Por Semanas (L-S)
          </button>
          
          <button
            type="button"
            onClick={() => setViewMode("all")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === "all"
                ? "bg-amber-600 text-white shadow-xs font-bold"
                : "text-slate-450 hover:text-white"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Todo Seguido
          </button>
        </div>

        {/* Tier B: Layout displays */}
        <div className="flex items-center gap-1.5 self-center justify-start md:justify-end">
          <span className="text-[10px] text-slate-400 font-mono hidden sm:inline mr-1 uppercase">Vistas:</span>
          
          {/* Board representation (Kanban) */}
          <button
            type="button"
            onClick={() => setLayoutMode("board")}
            className={`px-3 py-1.5 text-[11px] font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              layoutMode === "board"
                ? "bg-slate-700 text-white border border-slate-600"
                : "text-slate-400 hover:text-white border border-transparent hover:border-slate-800"
            }`}
            title="Vista de columnas físicas de taller"
          >
            <Columns className="w-3.5 h-3.5 text-amber-500" />
            <span>Tablero Flujo</span>
          </button>

          {/* Table representation (Spreadsheet) */}
          <button
            type="button"
            onClick={() => setLayoutMode("table")}
            className={`px-3 py-1.5 text-[11px] font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              layoutMode === "table"
                ? "bg-slate-700 text-white border border-slate-600"
                : "text-slate-400 hover:text-white border border-transparent hover:border-slate-800"
            }`}
            title="Vista condensada planilla ERP"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-500" />
            <span>Planilla ERP</span>
          </button>

          {/* Cards representation (Original cards) */}
          <button
            type="button"
            onClick={() => setLayoutMode("cards")}
            className={`px-3 py-1.5 text-[11px] font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              layoutMode === "cards"
                ? "bg-slate-700 text-white border border-slate-600"
                : "text-slate-400 hover:text-white border border-transparent hover:border-slate-800"
            }`}
            title="Vista de tarjetas detalladas"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-amber-500" />
            <span>Fichas Detalle</span>
          </button>
        </div>

      </div>

      {/* Advanced Filter Panel: Search + Model & Color Product Filters */}
      <div className="bg-white p-4.5 border border-gray-200 rounded-2xl space-y-3.5 shadow-3xs" id="central-filters-panel">
        
        <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
          <SlidersHorizontal className="w-4 h-4 text-amber-600" />
          <h3 className="text-[11px] font-bold uppercase text-gray-700 tracking-wider">
            Filtros Globales de Producto (Color, Modelo y Semanas)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* 1. Model Filter */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
              <Layers className="w-3 h-3 text-slate-400" />
              Filtrar por PRODUCTO (Modelo)
            </label>
            <select
              value={selectedModelFilter}
              onChange={(e) => setSelectedModelFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-gray-50 hover:bg-white text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            >
              <option value="All">Todos los modelos ({SHOE_MODELS.length})</option>
              {SHOE_MODELS.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {mod.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Color Filter */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
              <Palette className="w-3 h-3 text-slate-400" />
              Filtrar por COLOR
            </label>
            <select
              value={selectedColorFilter}
              onChange={(e) => setSelectedColorFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-gray-50 hover:bg-white text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            >
              <option value="All">Todos los colores ({SHOE_COLORS.length})</option>
              {SHOE_COLORS.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Text Search Engine */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
              <Search className="w-3 h-3 text-slate-400" />
              Búsqueda por Atributo
            </label>
            <input
              type="text"
              placeholder="Ej: OP-001, deportivo, Kevlar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-gray-50 hover:bg-white text-gray-850 placeholder-gray-400 focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          {/* 4. Sub-week Selector (Only active in "weeks" mode) */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
              <CalendarDays className="w-3 h-3 text-slate-400" />
              Calendario Semanal
            </label>
            <select
              value={selectedWeekFilter}
              disabled={viewMode !== "weeks"}
              onChange={(e) => setSelectedWeekFilter(e.target.value)}
              className={`w-full px-2.5 py-1.5 border rounded-lg text-xs transition-all focus:outline-hidden focus:ring-1 focus:ring-amber-500 ${
                viewMode !== "weeks" 
                  ? "bg-gray-100 border-gray-205 text-gray-400 cursor-not-allowed" 
                  : "bg-gray-50 hover:bg-white text-gray-800 border-gray-300 focus:border-amber-500"
              }`}
            >
              <option value="All">Ver Calendario Completo ({availableWeeks.length})</option>
              {availableWeeks.map((wk) => (
                <option key={wk.key} value={wk.key}>
                  {wk.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick status bar filter selection - hidden in board layout to avoid visual noise */}
        {layoutMode !== "board" && (
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-gray-100 justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 mr-1">Filtro Rápido Etapa:</span>
              <button
                onClick={() => setSelectedStatusFilter("All")}
                className={`px-3 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                  selectedStatusFilter === "All"
                    ? "bg-amber-600 border-amber-600 text-white"
                    : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                }`}
              >
                Todos ({orders.length})
              </button>
              {Object.values(ProductionStatus).map((status) => {
                const count = orders.filter((o) => o.status === status).length;
                return (
                  <button
                    key={status}
                    onClick={() => setSelectedStatusFilter(status)}
                    className={`px-3 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                      selectedStatusFilter === status
                        ? "bg-amber-600 border-amber-600 text-white"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>

            {/* Quick Clear button */}
            {(selectedModelFilter !== "All" || selectedColorFilter !== "All" || selectedStatusFilter !== "All" || selectedWeekFilter !== "All" || searchTerm) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedModelFilter("All");
                  setSelectedColorFilter("All");
                  setSelectedStatusFilter("All");
                  setSelectedWeekFilter("All");
                  setSearchTerm("");
                }}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded transition-all cursor-pointer"
              >
                Limpiar Filtros ×
              </button>
            )}
          </div>
        )}

        {/* Sorting control indicators (only relevant in layoutMode !== "board") */}
        {layoutMode !== "board" && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] justify-between text-gray-500 pt-2 border-t border-dashed border-gray-100">
            <div className="flex items-center gap-1.5">
              <b>Sorteo de Columnas:</b>
              <button
                onClick={() => toggleSort("createdAt")}
                className={`hover:text-amber-700 cursor-pointer ${sortBy === "createdAt" ? "text-amber-600 font-bold" : ""}`}
              >
                F. Registro {sortBy === "createdAt" && (sortOrder === "desc" ? "↓" : "↑")}
              </button>
              <span>•</span>
              <button
                onClick={() => toggleSort("totalPairs")}
                className={`hover:text-amber-700 cursor-pointer ${sortBy === "totalPairs" ? "text-amber-600 font-bold" : ""}`}
              >
                Volumen {sortBy === "totalPairs" && (sortOrder === "desc" ? "↓" : "↑")}
              </button>
              <span>•</span>
              <button
                onClick={() => toggleSort("date")}
                className={`hover:text-amber-700 cursor-pointer ${sortBy === "date" ? "text-amber-600 font-bold" : ""}`}
              >
                Fecha Planificada {sortBy === "date" && (sortOrder === "desc" ? "↓" : "↑")}
              </button>
            </div>

            <div className="text-xs text-gray-400 font-semibold select-all">
              Filtrados: <b>{sortedOrders.length}</b> / <b>{orders.length}</b> lotes
            </div>
          </div>
        )}

      </div>

      {/* Main List Rendering Zone */}
      {sortedOrders.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-10 text-center" id="empty-orders-view">
          <AlertCircle className="w-8 h-8 mx-auto text-gray-405 mb-2.5" />
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">No se encontraron lotes coincidentes</h3>
          <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
            Ajuste la búsqueda, modifique los filtros de Modelo/Color en el panel o elija otra semana planificada.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Output selection switch */}
          {layoutMode === "board" ? (
            /* Layout A: 6-Column Phase Dashboard (Visual Board) */
            renderVisualBoard()
          ) : layoutMode === "table" ? (
            /* Layout B: High-Density Spreadsheet Table */
            renderERPTable()
          ) : (
            /* Layout C: Traditional Detailed Cards (divided by Week Groups if requested) */
            viewMode === "weeks" && selectedWeekFilter === "All" ? (
              getGroupedOrdersByWeek().map((wkGroup) => (
                <div key={wkGroup.key} className="space-y-2.5" id={`group-week-${wkGroup.key}`}>
                  <div className="flex items-center gap-2 bg-amber-500/10 border-l-4 border-amber-500 py-1.5 px-3 rounded-r-lg">
                    <CalendarDays className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5 leading-none">
                      <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                        {wkGroup.label}
                      </h3>
                      <span className="text-[9px] bg-white border border-amber-500/20 text-amber-850 px-1.5 py-0.5 rounded font-mono font-bold mt-0.5 sm:mt-0 leading-none">
                        {wkGroup.items.length} {wkGroup.items.length === 1 ? "lote" : "lotes"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {wkGroup.items.map((order) => renderOrderCard(order))}
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-2.5">
                {viewMode === "weeks" && selectedWeekFilter !== "All" && (
                  <div className="flex items-center gap-2 bg-amber-500/10 border-l-4 border-amber-500 py-1.5 px-3 rounded-r-lg mb-1">
                    <CalendarDays className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider leading-none">
                      {getWeekRange(sortedOrders[0]?.date || "").label}
                    </h3>
                  </div>
                )}
                {sortedOrders.map((order) => renderOrderCard(order))}
              </div>
            )
          )}

        </div>
      )}

    </div>
  );
}
