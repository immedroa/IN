import React, { useState, useEffect } from "react";
import { 
  Package, 
  TrendingDown, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  Send, 
  Smartphone, 
  Mail, 
  Plus, 
  Minus, 
  Sparkles, 
  RefreshCw, 
  Printer, 
  Download, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Flame, 
  History,
  Play
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { InventoryItem, InventoryMovement } from "../types";

interface InventoryManagerProps {
  showToast: (message: string, type: "success" | "info" | "error") => void;
}

const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "inv-botin",
    name: "Botín de Cuero Clásico",
    stock: 22,
    safetyStock: 15,
    weeklySales: 10,
    productionDays: 4,
    category: "Formal"
  },
  {
    id: "inv-veloce",
    name: "Veloce-X (Deportivo)",
    stock: 28,
    safetyStock: 20,
    weeklySales: 18,
    productionDays: 5,
    category: "Deportivo"
  },
  {
    id: "inv-titan",
    name: "Titan B-90 (Bota de Seguridad)",
    stock: 30,
    safetyStock: 25,
    weeklySales: 15,
    productionDays: 6,
    category: "Industrial"
  },
  {
    id: "inv-augusto",
    name: "Augusto S-10 (Mocasín)",
    stock: 18,
    safetyStock: 15,
    weeklySales: 8,
    productionDays: 4,
    category: "Formal"
  },
  {
    id: "inv-urbano",
    name: "Urbano Neo (Casual)",
    stock: 35,
    safetyStock: 30,
    weeklySales: 22,
    productionDays: 3,
    category: "Casual"
  },
  {
    id: "inv-senda",
    name: "Senda G-80 (Botín de Montaña)",
    stock: 25,
    safetyStock: 20,
    weeklySales: 12,
    productionDays: 5,
    category: "Industrial"
  }
];

const INITIAL_MOVEMENTS: InventoryMovement[] = [
  {
    id: "mov-001",
    itemId: "inv-botin",
    itemName: "Botín de Cuero Clásico",
    type: "salida",
    quantity: 5,
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    notes: "Despacho a sucursal norte"
  },
  {
    id: "mov-002",
    itemId: "inv-veloce",
    itemName: "Veloce-X (Deportivo)",
    type: "ingreso",
    quantity: 15,
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    notes: "Ingreso de lote terminado de aparado"
  },
  {
    id: "mov-003",
    itemId: "inv-titan",
    itemName: "Titan B-90 (Bota de Seguridad)",
    type: "merma",
    quantity: 2,
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
    notes: "Cuero defectuoso detectado en control"
  }
];

export default function InventoryManager({ showToast }: InventoryManagerProps) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  
  // Mobile scanner terminal state
  const [mobileModelId, setMobileModelId] = useState<string>("inv-botin");
  const [mobileType, setMobileType] = useState<"ingreso" | "salida" | "merma">("salida");
  const [mobileQty, setMobileQty] = useState<number>(5);
  const [mobileNotes, setMobileNotes] = useState<string>("");
  const [isMobileSubmitting, setIsMobileSubmitting] = useState<boolean>(false);

  // AI Generation State
  const [selectedModelId, setSelectedModelId] = useState<string>("inv-botin");
  const [generatedLetter, setGeneratedLetter] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<number>(0);
  const [isAiSimulation, setIsAiSimulation] = useState<boolean>(false);

  // Real-time automatic dispatch alert tracker state
  const [latestAutoAlert, setLatestAutoAlert] = useState<{
    itemName: string;
    stockActual: number;
    safetyStock: number;
    timestamp: string;
    status: "procesando" | "generado" | "enviado";
    email?: string;
  } | null>(null);

  // Distribution Simulation States
  const [showWhatsAppModal, setShowWhatsAppModal] = useState<boolean>(false);
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false);
  const [showPDFModal, setShowPDFModal] = useState<boolean>(false);
  
  const [whatsappSent, setWhatsappSent] = useState<boolean>(false);
  const [whatsappSending, setWhatsappSending] = useState<boolean>(false);
  
  const [emailSent, setEmailSent] = useState<boolean>(false);
  const [emailSending, setEmailSending] = useState<boolean>(false);

  // Load state from localStorage
  useEffect(() => {
    const savedInv = localStorage.getItem("calzapro_mvp_inventory");
    const savedMov = localStorage.getItem("calzapro_mvp_movements");

    if (savedInv) {
      try {
        const parsed: InventoryItem[] = JSON.parse(savedInv);
        // Force all items to start above the safety limit
        const sanitized = parsed.map(item => {
          if (item.stock <= item.safetyStock) {
            return { ...item, stock: item.safetyStock + 5 };
          }
          return item;
        });
        setInventory(sanitized);
        localStorage.setItem("calzapro_mvp_inventory", JSON.stringify(sanitized));
      } catch (e) {
        setInventory(INITIAL_INVENTORY);
      }
    } else {
      setInventory(INITIAL_INVENTORY);
      localStorage.setItem("calzapro_mvp_inventory", JSON.stringify(INITIAL_INVENTORY));
    }

    if (savedMov) {
      try {
        setMovements(JSON.parse(savedMov));
      } catch (e) {
        setMovements(INITIAL_MOVEMENTS);
      }
    } else {
      setMovements(INITIAL_MOVEMENTS);
      localStorage.setItem("calzapro_mvp_movements", JSON.stringify(INITIAL_MOVEMENTS));
    }
  }, []);

  const saveInventory = (newInv: InventoryItem[]) => {
    setInventory(newInv);
    localStorage.setItem("calzapro_mvp_inventory", JSON.stringify(newInv));
  };

  const saveMovements = (newMov: InventoryMovement[]) => {
    setMovements(newMov);
    localStorage.setItem("calzapro_mvp_movements", JSON.stringify(newMov));
  };

  // Mobile Terminal Submit
  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileQty <= 0) {
      showToast("La cantidad debe ser mayor a 0", "error");
      return;
    }

    setIsMobileSubmitting(true);

    setTimeout(() => {
      const targetItem = inventory.find(i => i.id === mobileModelId);
      if (!targetItem) return;

      let stockAdjustment = mobileQty;
      if (mobileType === "salida" || mobileType === "merma") {
        stockAdjustment = -mobileQty;
      }

      // Check if stock is sufficient for exits
      if (mobileType === "salida" && targetItem.stock < mobileQty) {
        showToast(`Stock insuficiente. Solo quedan ${targetItem.stock} unidades de ${targetItem.name}.`, "error");
        setIsMobileSubmitting(false);
        return;
      }

      // 1. Update stock and check if safety limit is breached
      let triggerAutoFlow = false;
      let triggeredItem: any = null;
      let triggeredNewStock = 0;

      const updatedInventory = inventory.map(item => {
        if (item.id === mobileModelId) {
          const newStock = Math.max(0, item.stock + stockAdjustment);
          
          // Trigger alert if it falls below safety level
          if (newStock < item.safetyStock && item.stock >= item.safetyStock) {
            triggerAutoFlow = true;
            triggeredItem = item;
            triggeredNewStock = newStock;
            setTimeout(() => {
              showToast(`🚨 ¡GATILLO DE SEGURIDAD! El stock de ${item.name} (${newStock}) ha caído por debajo de su límite de seguridad (${item.safetyStock}).`, "error");
            }, 500);
          }
          
          return { ...item, stock: newStock };
        }
        return item;
      });

      saveInventory(updatedInventory);

      // 2. Add movement record
      const newMov: InventoryMovement = {
        id: `mov-${Math.floor(100 + Math.random() * 900)}`,
        itemId: mobileModelId,
        itemName: targetItem.name,
        type: mobileType,
        quantity: mobileQty,
        timestamp: new Date().toISOString(),
        notes: mobileNotes || (mobileType === "ingreso" ? "Ingreso operativo móvil" : mobileType === "salida" ? "Salida operativa móvil" : "Reporte de merma móvil")
      };

      saveMovements([newMov, ...movements]);

      showToast(`Movimiento registrado: ${mobileType.toUpperCase()} de ${mobileQty} uds para ${targetItem.name}.`, "success");
      
      // Reset mobile form values
      setMobileQty(5);
      setMobileNotes("");
      setIsMobileSubmitting(false);

      // Trigger automatic report generation and emailing sequence
      if (triggerAutoFlow && triggeredItem) {
        triggerAutoReportAndEmail(triggeredItem, triggeredNewStock);
      }
    }, 1000);
  };

  // Adjust stock values directly for easy simulation
  const handleQuickAdjustStock = (itemId: string, direction: "inc" | "dec") => {
    let triggerAutoFlow = false;
    let triggeredItem: any = null;
    let triggeredNewStock = 0;

    const updatedInventory = inventory.map(item => {
      if (item.id === itemId) {
        const adjustment = direction === "inc" ? 1 : -1;
        const newStock = Math.max(0, item.stock + adjustment);
        
        if (newStock < item.safetyStock && item.stock >= item.safetyStock) {
          triggerAutoFlow = true;
          triggeredItem = item;
          triggeredNewStock = newStock;
          showToast(`🚨 ¡ALERTA! ${item.name} está por debajo del stock de seguridad.`, "error");
        }
        return { ...item, stock: newStock };
      }
      return item;
    });

    saveInventory(updatedInventory);

    if (triggerAutoFlow && triggeredItem) {
      triggerAutoReportAndEmail(triggeredItem, triggeredNewStock);
    }
  };

  // Adjust Safety limits directly
  const handleSafetyAdjust = (itemId: string, newValue: number) => {
    const val = Math.max(0, newValue);
    let triggerAutoFlow = false;
    let triggeredItem: any = null;
    let triggeredNewStock = 0;

    const updatedInventory = inventory.map(item => {
      if (item.id === itemId) {
        const alertTriggered = item.stock < val && item.stock >= item.safetyStock;
        if (alertTriggered) {
          triggerAutoFlow = true;
          triggeredItem = item;
          triggeredNewStock = item.stock;
          showToast(`🚨 ¡Gatillo activado! El límite de seguridad aumentó sobre el stock actual de ${item.name}.`, "error");
        }
        return { ...item, safetyStock: val };
      }
      return item;
    });

    saveInventory(updatedInventory);

    if (triggerAutoFlow && triggeredItem) {
      triggerAutoReportAndEmail(triggeredItem, triggeredNewStock);
    }
  };

  // Automatic Report Generation and Instant Emailing dispatch sequence
  const triggerAutoReportAndEmail = async (item: InventoryItem, currentStockValue: number) => {
    setSelectedModelId(item.id);
    setIsGenerating(true);
    setGenerationStep(1);
    setGeneratedLetter("");
    setLatestAutoAlert({
      itemName: item.name,
      stockActual: currentStockValue,
      safetyStock: item.safetyStock,
      timestamp: new Date().toLocaleTimeString(),
      status: "procesando"
    });

    try {
      // Step 1: Simulated load time
      await new Promise(resolve => setTimeout(resolve, 800));
      setGenerationStep(2);
      
      // Step 2: Simulated load time
      await new Promise(resolve => setTimeout(resolve, 800));
      setGenerationStep(3);

      // Call Backend Express proxy with custom system instructions & user variables
      const res = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelName: item.name,
          stockActual: currentStockValue,
          safetyStock: item.safetyStock,
          ventasSemanales: item.weeklySales,
          tiempoProduccion: item.productionDays
        })
      });

      let letterText = "";
      let isSim = false;

      if (res.ok) {
        const data = await res.json();
        letterText = data.text;
        isSim = !!data.isSimulation;
      } else {
        throw new Error("Respuesta no exitosa de API");
      }

      setGeneratedLetter(letterText);
      setIsAiSimulation(isSim);
      setGenerationStep(4);
      setIsGenerating(false);

      // Transition automated status to 'generated'
      setLatestAutoAlert(prev => prev ? { ...prev, status: "generado" } : null);
      showToast("📝 Reporte IA redactado automáticamente. Preparando envío por Correo...", "info");

      // Simulated instant Email dispatch sequence
      setEmailSending(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setEmailSending(false);
      setEmailSent(true);

      setLatestAutoAlert(prev => prev ? { ...prev, status: "enviado", email: "medroavargas@gmail.com" } : null);
      showToast("📬 ¡Correo con Reporte y PDF enviado automáticamente a medroavargas@gmail.com!", "success");
      
      // Auto-open PDF Modal to show simple dashboard & key guidelines
      setTimeout(() => {
        setShowPDFModal(true);
      }, 500);

    } catch (error) {
      console.error("Auto trigger error:", error);
      
      // Local robust simulation fallback
      const localBackup = `Estimado Director, espero se encuentre muy bien. Le informo que nuestro ${item.name} ha llegado a un nivel de alerta: actualmente nos quedan solo ${currentStockValue} pares en el almacén, lo cual está por debajo de nuestro límite de seguridad de ${item.safetyStock} pares.

Considerando que hemos vendido ${item.weeklySales} pares en la última semana y necesitamos ${item.productionDays} días para fabricar un nuevo lote, le sugiero autorizar hoy mismo una nueva orden de producción. Esto nos permitirá reabastecer el almacén a tiempo y asegurar que no dejemos de atender a nuestros clientes en los próximos días.`;

      setGeneratedLetter(localBackup);
      setIsAiSimulation(true);
      setGenerationStep(4);
      setIsGenerating(false);

      // Still simulate the auto-dispatch on failure!
      setLatestAutoAlert(prev => prev ? { ...prev, status: "generado" } : null);
      setEmailSending(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setEmailSending(false);
      setEmailSent(true);

      setLatestAutoAlert(prev => prev ? { ...prev, status: "enviado", email: "medroavargas@gmail.com" } : null);
      showToast("📬 Correo con PDF adjunto enviado automáticamente a medroavargas@gmail.com (Respaldo)", "success");
      
      // Auto-open PDF Modal to show simple dashboard & key guidelines
      setTimeout(() => {
        setShowPDFModal(true);
      }, 500);
    }
  };

  // Trigger Gemini API generate content
  const handleGenerateLetter = async (modelId: string) => {
    const item = inventory.find(i => i.id === modelId);
    if (!item) return;

    setSelectedModelId(modelId);
    setIsGenerating(true);
    setGenerationStep(1);
    setGeneratedLetter("");

    // Step-by-step executive loader sequence to make the demonstration captivating
    const steps = [
      { text: "📥 Recibiendo datos crudos desde el ERP central...", delay: 1200 },
      { text: "🤖 Procesando variables a través del Cerebro del Asistente...", delay: 1500 },
      { text: "✍️ Redactando Carta Resumen sin jerga técnica para Dirección...", delay: 1500 }
    ];

    try {
      // Step 1
      await new Promise(resolve => setTimeout(resolve, steps[0].delay));
      setGenerationStep(2);

      // Step 2
      await new Promise(resolve => setTimeout(resolve, steps[1].delay));
      setGenerationStep(3);

      // Step 3 (Call actual API backend proxy)
      const res = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelName: item.name,
          stockActual: item.stock,
          stockSeguridad: item.safetyStock,
          ventasSemanales: item.weeklySales,
          tiempoProduccion: item.productionDays
        })
      });

      if (!res.ok) {
        throw new Error("Respuesta de API no exitosa.");
      }

      const data = await res.json();
      
      await new Promise(resolve => setTimeout(resolve, steps[2].delay));
      
      setGeneratedLetter(data.text);
      setIsAiSimulation(!!data.isSimulation);
      setGenerationStep(4);
      showToast("¡Carta resumen generada con éxito con Inteligencia Artificial!", "success");
    } catch (error) {
      console.error(error);
      showToast("Error llamando a Gemini, usando generador local de respaldo.", "info");
      
      // Local robust simulation as safety backup
      const localBackup = `Estimado Director, espero se encuentre muy bien. Le informo que nuestro ${item.name} ha llegado a un nivel de alerta: actualmente nos quedan solo ${item.stock} pares en el almacén, lo cual está por debajo de nuestro límite de seguridad de ${item.safetyStock} pares.

Considerando que hemos vendido ${item.weeklySales} pares en la última semana y necesitamos ${item.productionDays} días para fabricar un nuevo lote, le sugiero autorizar hoy mismo una nueva orden de producción. Esto nos permitirá reabastecer el almacén a tiempo y asegurar que no dejemos de atender a nuestros clientes en los próximos días.`;
      
      setGeneratedLetter(localBackup);
      setIsAiSimulation(true);
      setGenerationStep(4);
    } finally {
      setIsGenerating(false);
    }
  };

  // Reset inventory to seed data for easy demo restarts
  const handleResetInventory = () => {
    // Force a 100% safe starting point
    const resetInv = INITIAL_INVENTORY.map(item => {
      let safeStock = item.safetyStock + 5;
      return { ...item, stock: safeStock };
    });
    saveInventory(resetInv);
    saveMovements(INITIAL_MOVEMENTS);
    setGeneratedLetter("");
    setLatestAutoAlert(null);
    setEmailSent(false);
    setEmailSending(false);
    setWhatsappSent(false);
    setWhatsappSending(false);
    showToast("Simulador de Inventario MVP de Fábrica reiniciado con stock inicial 100% seguro.", "info");
  };

  // WhatsApp Simulation Trigger
  const triggerWhatsAppSimulation = () => {
    if (!generatedLetter) {
      showToast("Debe generar la carta resumen primero", "error");
      return;
    }
    setWhatsappSent(false);
    setShowWhatsAppModal(true);
  };

  const executeWhatsAppSend = () => {
    setWhatsappSending(true);
    setTimeout(() => {
      setWhatsappSending(false);
      setWhatsappSent(true);
      showToast("Mensaje de WhatsApp enviado al Director General con éxito.", "success");
    }, 2000);
  };

  // Email Simulation Trigger
  const triggerEmailSimulation = () => {
    if (!generatedLetter) {
      showToast("Debe generar la carta resumen primero", "error");
      return;
    }
    setEmailSent(false);
    setShowEmailModal(true);
  };

  const executeEmailSend = () => {
    setEmailSending(true);
    setTimeout(() => {
      setEmailSending(false);
      setEmailSent(true);
      showToast("Correo electrónico enviado con éxito al Director General.", "success");
    }, 2000);
  };

  const currentSelectedProduct = inventory.find(i => i.id === selectedModelId);

  return (
    <div className="space-y-6">
      
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-800 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-6 scale-150 pointer-events-none">
          <Package size={240} />
        </div>
        
        <div className="max-w-3xl relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 rounded-full border border-amber-400/30 text-xs font-semibold text-amber-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Demostración de MVP Tecnológico para Jurados</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-white uppercase">
            Módulo MVP Integrado: Inventario Inteligente & Alertas IA
          </h2>
          <p className="text-xs sm:text-sm text-amber-100 leading-relaxed max-w-2xl">
            Este módulo integra la captura de inventarios en campo, monitoriza límites críticos en tiempo real y traduce variables crudas en reportes narrativos listos para directivos usando Inteligencia Artificial.
          </p>
          
          <div className="flex flex-wrap gap-2 pt-2">
            <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 text-[10.5px] font-mono">
              📲 1. Captura Móvil
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 text-[10.5px] font-mono">
              🚨 2. Gatillo Crítico
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 text-[10.5px] font-mono">
              🤖 3. Traducción IA
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 text-[10.5px] font-mono">
              📦 4. WhatsApp & PDF
            </div>
          </div>
        </div>
      </div>

      {/* AUTOMATED FLOW REAL-TIME DASHBOARD */}
      {latestAutoAlert && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border-2 border-red-200 rounded-3xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-red-600 text-white rounded-2xl shrink-0 animate-pulse">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase font-mono px-2 py-0.5 bg-red-600 text-white rounded-md tracking-wider">
                  GATILLO CRÍTICO DETECTADO
                </span>
                <span className="text-[10px] text-gray-500 font-semibold font-mono">
                  Hace un instante ({latestAutoAlert.timestamp})
                </span>
              </div>
              <h3 className="text-base font-bold text-gray-900 mt-1">
                {latestAutoAlert.itemName} ha descendido por debajo del stock de seguridad
              </h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Stock actual: <strong className="text-red-600 text-sm font-mono">{latestAutoAlert.stockActual}</strong> pares | Límite esperado: <strong className="text-gray-800 font-mono">{latestAutoAlert.safetyStock}</strong> pares.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch md:items-center gap-3 w-full md:w-auto">
            {/* Automation steps */}
            <div className="bg-white border border-gray-150 rounded-2xl p-3 flex flex-col justify-center min-w-[210px] shadow-3xs">
              <span className="text-[9px] text-gray-400 font-bold uppercase font-mono">Simulador de Integración (Make/Zapier)</span>
              
              <div className="space-y-1.5 mt-1.5 text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>1. Gatillo de seguridad activado</span>
                </div>
                
                <div className="flex items-center gap-1.5">
                  {latestAutoAlert.status === "procesando" ? (
                    <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                  <span className={latestAutoAlert.status === "procesando" ? "text-amber-600" : "text-emerald-600"}>
                    2. Traducción IA completada
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {latestAutoAlert.status === "enviado" ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin shrink-0" />
                  )}
                  <span className={latestAutoAlert.status === "enviado" ? "text-emerald-600" : "text-amber-600 animate-pulse"}>
                    3. Reporte enviado por Correo
                  </span>
                </div>
              </div>
            </div>

            {/* Email dispatch success marker */}
            {latestAutoAlert.status === "enviado" && (
              <div className="bg-emerald-600 text-white rounded-2xl p-3 text-center flex flex-col justify-center items-center min-w-[170px] border border-emerald-700 shadow-3xs">
                <Mail className="w-5 h-5 mb-1 animate-bounce" />
                <span className="text-[9px] font-bold uppercase tracking-wider font-mono">CORREO AUTO-ENVIADO</span>
                <span className="text-[10px] font-bold mt-0.5 font-sans">medroavargas@gmail.com</span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Column Left: Industrial Mobile terminal simulator (4 Cols) */}
        <div className="lg:col-span-12 xl:col-span-4 space-y-4">
          
          {/* Rugged Scanner Mockup Frame */}
          <div className="bg-slate-900 rounded-3xl border-4 border-slate-800 shadow-xl overflow-hidden relative">
            {/* Speaker bar */}
            <div className="bg-slate-950 h-5 flex justify-center items-center gap-1.5">
              <div className="w-8 h-1 bg-slate-800 rounded-full" />
              <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
            </div>

            {/* Industrial screen header */}
            <div className="bg-slate-850 p-3.5 border-b border-slate-950 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-amber-500" />
                <span className="text-[10px] font-bold font-mono tracking-wider text-slate-300">CALZAPRO SCANNER PRO</span>
              </div>
              <span className="text-[9px] bg-slate-950 px-1.5 py-0.5 rounded font-mono text-emerald-400 font-bold">
                ONLINE
              </span>
            </div>

            {/* Screen Content Area */}
            <div className="p-4 bg-slate-950 text-slate-100 min-h-[420px] flex flex-col justify-between">
              <div>
                <div className="mb-4 text-center">
                  <span className="text-[9px] text-amber-400 uppercase tracking-widest font-mono font-bold block">Terminal de Operario</span>
                  <h3 className="text-sm font-bold text-white mt-0.5 uppercase tracking-tight">Ingreso Operativo Rápido</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Captura directa de movimientos en el almacén</p>
                </div>

                <form onSubmit={handleMobileSubmit} className="space-y-3">
                  {/* Select Footwear */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase font-bold text-slate-400">Modelo de Calzado</label>
                    <select
                      value={mobileModelId}
                      onChange={(e) => setMobileModelId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
                    >
                      {inventory.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.stock} pares)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Transaction Type Slider buttons */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase font-bold text-slate-400 block mb-1">Tipo de Operación</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMobileType("ingreso")}
                        className={`py-1.5 rounded-xl text-[10.5px] font-bold flex flex-col items-center justify-center gap-1 border transition-all ${
                          mobileType === "ingreso"
                            ? "bg-emerald-600 border-emerald-500 text-white"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span>INGRESO</span>
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setMobileType("salida")}
                        className={`py-1.5 rounded-xl text-[10.5px] font-bold flex flex-col items-center justify-center gap-1 border transition-all ${
                          mobileType === "salida"
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5 text-blue-400" />
                        <span>SALIDA</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMobileType("merma")}
                        className={`py-1.5 rounded-xl text-[10.5px] font-bold flex flex-col items-center justify-center gap-1 border transition-all ${
                          mobileType === "merma"
                            ? "bg-amber-700 border-amber-600 text-white"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                        <span>MERMA</span>
                      </button>
                    </div>
                  </div>

                  {/* Quantity input & Simple controls */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase font-bold text-slate-400 block">Cantidad (Pares)</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMobileQty(q => Math.max(1, q - 1))}
                        className="p-2 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800 font-bold text-white text-xs select-none active:scale-95"
                      >
                        <Minus className="w-4 h-4 text-slate-350" />
                      </button>
                      <input
                        type="number"
                        required
                        min="1"
                        value={mobileQty}
                        onChange={(e) => setMobileQty(Math.max(1, parseInt(e.target.value) || 0))}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl py-1.5 text-center text-sm font-bold text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setMobileQty(q => q + 1)}
                        className="p-2 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800 font-bold text-white text-xs select-none active:scale-95"
                      >
                        <Plus className="w-4 h-4 text-slate-350" />
                      </button>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase font-bold text-slate-400">Observaciones (Opcional)</label>
                    <input
                      type="text"
                      placeholder="Ej: Entrega urgente de taller"
                      value={mobileNotes}
                      onChange={(e) => setMobileNotes(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Quick Preset Buttons */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="text-[8.5px] font-mono text-slate-500">Ajuste rápido:</span>
                    <button
                      type="button"
                      onClick={() => setMobileQty(5)}
                      className="px-2 py-0.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[8.5px] font-mono text-slate-300 rounded"
                    >
                      5p
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileQty(10)}
                      className="px-2 py-0.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[8.5px] font-mono text-slate-300 rounded"
                    >
                      10p
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileQty(15)}
                      className="px-2 py-0.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[8.5px] font-mono text-slate-300 rounded"
                    >
                      15p
                    </button>
                  </div>

                  {/* Submission Button */}
                  <button
                    type="submit"
                    disabled={isMobileSubmitting}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-md mt-4 uppercase cursor-pointer"
                  >
                    {isMobileSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sincronizando...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Registrar Movimiento</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Laser Scanner Bar Mockup */}
              <div className="border-t border-slate-900 pt-3.5 mt-4 flex items-center justify-between text-[9px] font-mono text-slate-500">
                <span>WIFI: SEÑAL FUERTE</span>
                <span className="text-amber-500 flex items-center gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping inline-block" />
                  LASER READ READY
                </span>
              </div>
            </div>

            {/* Industrial physical key mockup at the bottom */}
            <div className="bg-slate-900 p-2 border-t border-slate-950 flex justify-center gap-2">
              <div className="w-10 h-2 bg-amber-500 rounded-sm" />
              <div className="w-4 h-2 bg-slate-800 rounded-full" />
              <div className="w-4 h-2 bg-slate-800 rounded-full" />
            </div>
          </div>

          {/* Quick instructions widget */}
          <div className="bg-slate-950 text-slate-300 rounded-2xl p-4 border border-slate-900 space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-tight">Instrucción para la Demostración</h4>
            <p className="text-[11px] text-slate-400 leading-normal">
              Utiliza el terminal para restar stock al <b>Botín de Cuero Clásico</b> (por debajo de 15 pares) y observa cómo se dispara automáticamente el <b>Gatillo de Seguridad</b> en la tabla del costado derecho.
            </p>
          </div>

        </div>

        {/* Column Right: Safety Monitor Table & AI engine (8 Cols) */}
        <div className="lg:col-span-12 xl:col-span-8 space-y-6">
          
          {/* Section: Stock Safety Monitor Table */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-3xs overflow-hidden">
            <div className="p-5 border-b border-gray-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-tight flex items-center gap-2">
                  <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />
                  Gatillo de Seguridad: Monitoreo de Niveles Críticos
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  El sistema ERP vigila de forma ininterrumpida que el stock disponible cubra la demanda de amortiguamiento.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetInventory}
                  className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer"
                  title="Reiniciar a valores por defecto para iniciar demo de nuevo"
                >
                  <RefreshCw className="w-3 h-3 text-amber-500" />
                  <span>Reiniciar Valores</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Modelo</th>
                    <th className="py-3 px-3 text-center">Stock Actual</th>
                    <th className="py-3 px-3 text-center">Mínimo (Seguridad)</th>
                    <th className="py-3 px-3 text-center">Ventas Sem.</th>
                    <th className="py-3 px-3 text-center">Fabricación</th>
                    <th className="py-3 px-4 text-center">Gatillo / Estado</th>
                    <th className="py-3 px-4 text-right">Acción IA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {inventory.map(item => {
                    const isBreached = item.stock < item.safetyStock;
                    return (
                      <tr 
                        key={item.id} 
                        className={`text-xs hover:bg-slate-50 transition-colors ${
                          isBreached ? "bg-amber-50/20" : ""
                        }`}
                      >
                        {/* Model name & class */}
                        <td className="py-3 px-4">
                          <div>
                            <span className="font-bold text-gray-850 block">{item.name}</span>
                            <span className="text-[10px] font-mono text-gray-400 uppercase">{item.category}</span>
                          </div>
                        </td>

                        {/* Current Stock */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleQuickAdjustStock(item.id, "dec")}
                              className="p-1 hover:bg-gray-200 text-gray-500 rounded cursor-pointer active:scale-95"
                              title="Restar 1 unidad"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className={`font-mono font-bold text-sm w-8 inline-block text-center ${
                              isBreached ? "text-amber-600" : "text-gray-800"
                            }`}>
                              {item.stock}
                            </span>
                            <button
                              onClick={() => handleQuickAdjustStock(item.id, "inc")}
                              className="p-1 hover:bg-gray-200 text-gray-500 rounded cursor-pointer active:scale-95"
                              title="Sumar 1 unidad"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        {/* Safety Limit */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="number"
                              value={item.safetyStock}
                              onChange={(e) => handleSafetyAdjust(item.id, parseInt(e.target.value) || 0)}
                              className="w-12 bg-gray-50 hover:bg-gray-100 font-mono text-xs font-semibold text-center text-gray-700 border border-gray-200 rounded py-0.5 focus:outline-none focus:border-amber-500"
                              title="Haz clic para modificar el límite de seguridad y simular alarmas"
                            />
                            <span className="text-[10px] text-gray-400 font-mono">par</span>
                          </div>
                        </td>

                        {/* Weekly sales */}
                        <td className="py-3 px-3 text-center font-mono font-bold text-gray-700">
                          {item.weeklySales}p
                        </td>

                        {/* Production days */}
                        <td className="py-3 px-3 text-center font-mono font-bold text-gray-700">
                          {item.productionDays}d
                        </td>

                        {/* Safety Trigger Status */}
                        <td className="py-3 px-4 text-center">
                          {isBreached ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-[9.5px] font-extrabold font-mono tracking-tight animate-pulse uppercase">
                              <AlertCircle className="w-3 h-3 text-amber-500 shrink-0" />
                              Quiebre Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-[9.5px] font-extrabold font-mono tracking-tight uppercase">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                              Seguro
                            </span>
                          )}
                        </td>

                        {/* Execute IA letter creation */}
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleGenerateLetter(item.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 transition-all cursor-pointer shadow-3xs active:scale-95 ${
                              isBreached 
                                ? "bg-amber-500 hover:bg-amber-600 text-slate-950" 
                                : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                            <span>Traducir IA</span>
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3.5 bg-gray-50 border-t border-gray-150 text-[10.5px] text-gray-500 leading-normal flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
              <span><b>Nota de Simulación:</b> Puedes hacer clic en los botones <b>+</b> y <b>-</b> de Stock Actual, o editar el <b>Mínimo</b> en el cuadro, para manipular los límites críticos en vivo.</span>
            </div>
          </div>

          {/* Section: Gemini AI Translation & Omni-channel Distribution */}
          <div className="bg-slate-950 border border-slate-900 rounded-3xl shadow-sm text-slate-100 p-5 space-y-4">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-500">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight">
                    Motor de Traducción (IA) - Cerebro Asistente
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Transforma reportes complejos y data de almacén a reportes claros para la Gerencia (sin tecnicismos)
                  </p>
                </div>
              </div>

              {currentSelectedProduct && (
                <div className="bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
                  <span className="text-[9px] uppercase font-mono font-bold text-slate-400">Canal Directo:</span>
                  <span className="text-xs font-bold text-amber-400 truncate max-w-40">{currentSelectedProduct.name}</span>
                </div>
              )}
            </div>

            {/* AI Generation State Box */}
            <div className="bg-slate-900/60 rounded-2xl border border-slate-900 p-4 min-h-[180px] flex flex-col justify-center relative overflow-hidden">
              
              <AnimatePresence mode="wait">
                {/* STATE 0: No letter generated yet */}
                {!isGenerating && !generatedLetter && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-6 space-y-3.5"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-300 font-semibold">No se ha generado ningún resumen ejecutivo aún</p>
                      <p className="text-[11px] text-slate-500 max-w-md mx-auto leading-relaxed">
                        Selecciona un modelo en la tabla superior que tenga Alerta y presiona el botón <b>"Traducir IA"</b> para redactar la carta resumen automatizada de inmediato.
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleGenerateLetter("inv-botin")}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold rounded-xl inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 fill-slate-950" />
                      <span>Ejecutar Simulación con Botín Clásico (8 pares)</span>
                    </button>
                  </motion.div>
                )}

                {/* STATE 1: Generation in progress (detailed sequence) */}
                {isGenerating && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 py-6 text-center"
                  >
                    {/* Animated Loader Circle */}
                    <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
                      <div className="absolute inset-0 rounded-full border-4 border-t-amber-500 border-r-amber-500/20 animate-spin" />
                      <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold font-mono text-amber-400 uppercase tracking-wider">
                        PROCESANDO CON INTELIGENCIA ARTIFICIAL
                      </h4>
                      
                      {/* Step Progress indicators */}
                      <div className="max-w-xs mx-auto text-left space-y-2 pt-2">
                        <div className="flex items-center gap-2 text-[10.5px]">
                          <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold ${
                            generationStep >= 1 ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-500"
                          }`}>
                            1
                          </span>
                          <span className={generationStep >= 1 ? "text-slate-200" : "text-slate-500"}>
                            Extrayendo datos de stock y ventas
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-[10.5px]">
                          <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold ${
                            generationStep >= 2 ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-500"
                          }`}>
                            2
                          </span>
                          <span className={generationStep >= 2 ? "text-slate-200" : "text-slate-500"}>
                            Aplicando Prompt Maestro (Generación X friendly)
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-[10.5px]">
                          <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold ${
                            generationStep >= 3 ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-500"
                          }`}>
                            3
                          </span>
                          <span className={generationStep >= 3 ? "text-slate-200" : "text-slate-500"}>
                            Redactando Carta Resumen sin jerga técnica
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STATE 2: Completed Letter Display */}
                {!isGenerating && generatedLetter && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>DOCUMENTO GENERADO POR IA</span>
                      {isAiSimulation ? (
                        <span className="text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded">MODO SIMULADOR ACTIVO</span>
                      ) : (
                        <span className="text-emerald-400 font-bold bg-emerald-400/10 px-2 py-0.5 rounded">GEMINI 3.5 FLASH ONLINE</span>
                      )}
                    </div>

                    {/* Styled Executive letter box */}
                    <div className="bg-slate-50 text-gray-900 p-5 sm:p-6 rounded-2xl shadow-inner border border-gray-200 relative print-layout">
                      
                      {/* Letterhead */}
                      <div className="border-b border-gray-300 pb-3 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-gray-500">
                        <div>
                          <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase font-mono">REPORTE DE ALMACÉN CENTRAL</p>
                          <h4 className="text-xs font-bold text-gray-800 font-display">CALZAPRO MANUFACTURERA DE CALZADO</h4>
                        </div>
                        <div className="text-[9px] sm:text-[10px] font-mono text-right text-gray-400 font-semibold">
                          <span>Fecha: 25 de Junio, 2026</span>
                          <span className="block">Ref: Alerta de Stock Crítico</span>
                        </div>
                      </div>

                      {/* Content (The narrative letter) */}
                      <div className="space-y-4">
                        <p className="text-[11.5px] leading-relaxed text-gray-800 font-sans whitespace-pre-line">
                          {generatedLetter}
                        </p>
                      </div>

                      {/* Signature simulation */}
                      <div className="border-t border-gray-200/60 pt-4 mt-5 flex flex-col sm:flex-row sm:items-center justify-between text-[10px] text-gray-400 font-mono font-semibold">
                        <span>Asistente Inteligente de Inventarios</span>
                        <span>Firma del Supervisor de Turno: medroavargas@gmail.com</span>
                      </div>

                      {/* Print watermark */}
                      <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none select-none text-slate-800 text-[11px] font-mono font-bold tracking-widest">
                        COMPLIANT VERIFIED
                      </div>
                    </div>

                    {/* MVP Step 4: Distribution Panel */}
                    <div className="pt-2 border-t border-slate-900 space-y-3">
                      <p className="text-[10.5px] font-semibold text-slate-300 uppercase tracking-wide">
                        4. Ensamblaje y Envío Omnicanal (Demostración de Distribución)
                      </p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        
                        {/* Download Print Mock PDF */}
                        <button
                          onClick={() => setShowPDFModal(true)}
                          className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-200 rounded-xl border border-slate-800 hover:border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-3xs active:scale-95"
                        >
                          <Printer className="w-4 h-4 text-amber-500" />
                          <span>Ensamblar PDF</span>
                        </button>

                        {/* WhatsApp Dispatch Simulation */}
                        <button
                          onClick={triggerWhatsAppSimulation}
                          className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-200 rounded-xl border border-slate-800 hover:border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-3xs active:scale-95"
                        >
                          <Smartphone className="w-4 h-4 text-emerald-500" />
                          <span>Simular WhatsApp</span>
                        </button>

                        {/* Email Dispatch Simulation */}
                        <button
                          onClick={triggerEmailSimulation}
                          className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-200 rounded-xl border border-slate-800 hover:border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-3xs active:scale-95"
                        >
                          <Mail className="w-4 h-4 text-sky-500" />
                          <span>Enviar Correo</span>
                        </button>

                      </div>
                    </div>

                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>

        </div>

      </div>

      {/* WHATSAPP MODAL SIMULATOR */}
      {showWhatsAppModal && (
        <div className="fixed inset-0 bg-black/70 z-55 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-zinc-900 rounded-3xl max-w-sm w-full border border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
            
            {/* Phone header */}
            <div className="bg-zinc-950 p-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-bold text-sm">
                  DG
                </div>
                <div>
                  <h4 className="text-xs font-bold">Director General</h4>
                  <span className="text-[9px] text-emerald-400 font-medium">En línea</span>
                </div>
              </div>
              <button 
                onClick={() => setShowWhatsAppModal(false)}
                className="p-1 hover:bg-zinc-850 rounded-lg text-zinc-400 hover:text-white text-xs"
              >
                Cerrar ×
              </button>
            </div>

            {/* Chat Area */}
            <div className="p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 to-black h-[320px] overflow-y-auto space-y-3.5 flex flex-col justify-end">
              
              {/* Automated message preview */}
              <div className="bg-zinc-800 text-slate-300 p-3 rounded-2xl rounded-tl-none text-[10px] leading-relaxed max-w-[85%]">
                Hola, ¿cómo va el stock de planta el día de hoy? Estaré en reunión, déjame el reporte de seguridad por aquí.
                <span className="block text-[8px] text-slate-550 text-right mt-1">14:52</span>
              </div>

              {whatsappSent && (
                <div className="bg-emerald-950 text-emerald-100 p-3 rounded-2xl rounded-tr-none text-[10px] leading-relaxed max-w-[85%] self-end">
                  {generatedLetter}
                  <div className="flex items-center justify-end gap-1 mt-1 text-[8px] text-emerald-400">
                    <span>15:01</span>
                    <span className="font-bold">✓✓</span>
                  </div>
                </div>
              )}

            </div>

            {/* Simulated Action area */}
            <div className="p-3 bg-zinc-950 border-t border-zinc-850 flex items-center gap-2">
              <div className="flex-1 bg-zinc-900 rounded-full px-3.5 py-2 text-[10.5px] text-zinc-400 italic truncate">
                {whatsappSent ? "Mensaje enviado y entregado" : "Presiona 'Disparar WhatsApp'..."}
              </div>
              
              {!whatsappSent ? (
                <button
                  onClick={executeWhatsAppSend}
                  disabled={whatsappSending}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-full flex items-center gap-1 transition-all"
                >
                  {whatsappSending ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  <span>{whatsappSending ? "Enviando..." : "Disparar"}</span>
                </button>
              ) : (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1 pr-1">
                  <CheckCircle2 className="w-4 h-4" /> Envió Exitoso
                </span>
              )}
            </div>

          </div>
        </div>
      )}

      {/* EMAIL MODAL SIMULATOR */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black/70 z-55 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden flex flex-col text-gray-900">
            
            {/* Email Header bar */}
            <div className="bg-gray-950 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4.5 h-4.5 text-sky-400" />
                <h4 className="text-xs font-bold uppercase tracking-tight">Consola de Correo Corporativo - CalzaPro ERP</h4>
              </div>
              <button 
                onClick={() => setShowEmailModal(false)}
                className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                Cerrar ×
              </button>
            </div>

            {/* Mail Fields */}
            <div className="p-4 bg-gray-50 border-b border-gray-250 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-14 text-gray-500 font-semibold font-mono">De:</span>
                <span className="bg-gray-200/80 px-2 py-0.5 rounded text-gray-700 font-mono font-bold">supervisor_taller@calzapro.com</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-14 text-gray-500 font-semibold font-mono">Para:</span>
                <span className="bg-gray-200/80 px-2 py-0.5 rounded text-gray-700 font-mono font-bold">director_general@calzapro.com</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-14 text-gray-500 font-semibold font-mono">Asunto:</span>
                <span className="font-bold text-gray-900 truncate">
                  [URGENTE] Alerta Crítica de Inventario: {currentSelectedProduct?.name} por debajo del stock de seguridad
                </span>
              </div>
            </div>

            {/* Email Body */}
            <div className="p-5 min-h-[180px] max-h-[250px] overflow-y-auto font-sans text-xs text-gray-800 leading-relaxed whitespace-pre-line bg-white">
              {emailSent ? (
                <div className="text-center py-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-gray-900">¡Correo Electrónico Despachado!</p>
                    <p className="text-[10.5px] text-gray-500">
                      El reporte ejecutivo fue enviado exitosamente al buzón del Director General de la empresa.
                    </p>
                  </div>
                </div>
              ) : (
                generatedLetter
              )}
            </div>

            {/* Email Action bar */}
            <div className="p-3 bg-gray-50 border-t border-gray-200/80 flex items-center justify-between">
              <span className="text-[10px] text-gray-450 font-mono">MVP Automated Delivery System v1.0</span>
              
              {!emailSent ? (
                <button
                  onClick={executeEmailSend}
                  disabled={emailSending}
                  className="px-4.5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  {emailSending ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{emailSending ? "Despachando Correo..." : "Enviar Correo Directivo"}</span>
                </button>
              ) : (
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-750 font-bold text-xs rounded-lg cursor-pointer"
                >
                  Entendido
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* PRINT / MOCK PDF MODAL */}
      {showPDFModal && currentSelectedProduct && (
        <div className="fixed inset-0 bg-black/75 z-55 flex items-center justify-center p-4 backdrop-blur-3xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full border border-gray-200 shadow-2xl overflow-hidden flex flex-col text-gray-950">
            
            {/* Header bar */}
            <div className="bg-slate-950 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
                <h4 className="text-xs font-bold uppercase tracking-tight">Consola de Documentos y PDF Corporativos - CalzaPro ERP</h4>
              </div>
              <button 
                onClick={() => setShowPDFModal(false)}
                className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                Cerrar ×
              </button>
            </div>

            {/* Print Area Preview */}
            <div className="p-6 overflow-y-auto bg-slate-100 max-h-[500px] flex justify-center">
              
              {/* Actual Document Mockup */}
              <div className="bg-white w-[600px] p-8 shadow-lg rounded-xl border border-gray-250 text-gray-900 font-sans leading-relaxed text-xs relative">
                
                {/* Official Letterhead Header */}
                <div className="border-b-2 border-slate-900 pb-4 mb-5 flex justify-between items-start">
                  <div>
                    <h2 className="text-sm font-black tracking-tight text-slate-900 font-sans">CORPORATIVO CALZAPRO S.A. DE C.V.</h2>
                    <p className="text-[8.5px] text-gray-500 font-medium">Planta de Manufactura Industrial de Calzado • Control de Almacenes</p>
                    <p className="text-[8.5px] text-gray-400 leading-none">León, Guanajuato, México</p>
                  </div>
                  <div className="text-right text-[8.5px] text-gray-500 font-mono">
                    <p className="font-bold text-slate-900 text-[10px]">CARTA INFORME EJECUTIVO</p>
                    <p className="text-red-600 font-bold">Ref: ALERTA STOCK CRÍTICO</p>
                    <p>Fecha: {new Date().toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Receiver Info */}
                <div className="mb-4 text-[10px] space-y-0.5 border-l-4 border-amber-500 pl-3">
                  <p className="text-[8.5px] font-mono text-gray-400 uppercase font-bold">Atención:</p>
                  <p className="font-extrabold text-slate-900">DIRECTOR GENERAL DE MANUFACTURA</p>
                  <p className="text-gray-500 font-medium">Departamento de Operaciones & Abastecimiento Estratégico</p>
                </div>

                {/* AUTOMATIC DISPATCH BANNER */}
                <div className="mb-5 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-emerald-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold text-[10.5px]">¡Envío Automático Exitoso por Correo!</p>
                      <p className="text-[8.5px] text-emerald-700/90">Este reporte y su anexo PDF fueron enviados a <strong>medroavargas@gmail.com</strong> vía Make/Zapier.</p>
                    </div>
                  </div>
                  <span className="text-[8.5px] font-mono font-bold bg-emerald-600 text-white px-2 py-0.5 rounded">AUTO-DESPACHADO</span>
                </div>

                {/* SIMPLE DASHBOARD WIDGET */}
                <div className="mb-5 bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 font-mono">
                    Dashboard Métrico Sencillo: {currentSelectedProduct.name}
                  </h3>
                  <div className="grid grid-cols-5 gap-2 text-center">
                    <div className="bg-white border border-gray-150 rounded-lg p-2 shadow-3xs">
                      <p className="text-[8px] font-bold text-gray-400 uppercase font-mono">Seguridad</p>
                      <p className="text-sm font-bold text-slate-700 font-mono mt-0.5">{currentSelectedProduct.safetyStock}</p>
                      <p className="text-[7.5px] text-gray-500">Mínimo</p>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-2 shadow-3xs">
                      <p className="text-[8px] font-bold text-red-500 uppercase font-mono">Stock Real</p>
                      <p className="text-base font-black text-red-600 font-mono mt-0.5">{currentSelectedProduct.stock}</p>
                      <p className="text-[7.5px] text-red-500 font-bold">¡ALERTA!</p>
                    </div>
                    <div className="bg-white border border-gray-150 rounded-lg p-2 shadow-3xs">
                      <p className="text-[8px] font-bold text-gray-400 uppercase font-mono">Vtas Sem</p>
                      <p className="text-sm font-bold text-slate-700 font-mono mt-0.5">{currentSelectedProduct.weeklySales}</p>
                      <p className="text-[7.5px] text-gray-500">Pares / sem</p>
                    </div>
                    <div className="bg-white border border-gray-150 rounded-lg p-2 shadow-3xs">
                      <p className="text-[8px] font-bold text-gray-400 uppercase font-mono">Plazo Fab</p>
                      <p className="text-sm font-bold text-slate-700 font-mono mt-0.5">{currentSelectedProduct.productionDays}</p>
                      <p className="text-[7.5px] text-gray-500">Días de espera</p>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 shadow-3xs">
                      <p className="text-[8px] font-bold text-amber-600 uppercase font-mono">Cobertura</p>
                      <p className="text-sm font-bold text-amber-700 font-mono mt-0.5">
                        {Math.max(1, Math.round(currentSelectedProduct.stock / Math.max(1, currentSelectedProduct.weeklySales / 7)))} días
                      </p>
                      <p className="text-[7.5px] text-amber-600">Estimado</p>
                    </div>
                  </div>
                </div>

                {/* GUIDELINES & CONTEXT */}
                <div className="mb-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl p-3 text-[9.5px]">
                    <h4 className="font-extrabold text-amber-800 uppercase font-mono mb-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> INDICACIONES CLAVE DEL CONTEXTO
                    </h4>
                    <ul className="list-disc pl-3.5 space-y-1 text-amber-900/90 font-medium">
                      <li>El stock ha quebrado el límite mínimo de seguridad de <strong className="font-mono">{currentSelectedProduct.safetyStock}</strong> pares.</li>
                      <li>Demanda registrada de <strong className="font-mono">{(currentSelectedProduct.weeklySales / 7).toFixed(1)}</strong> pares promedio por día de operación.</li>
                      <li>Vulnerabilidad inminente ante fluctuaciones de demanda en los próximos días.</li>
                    </ul>
                  </div>

                  <div className="bg-rose-50/50 border border-rose-200/60 rounded-xl p-3 text-[9.5px]">
                    <h4 className="font-extrabold text-rose-800 uppercase font-mono mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> EL PROBLEMA A RESOLVER
                    </h4>
                    <ul className="list-disc pl-3.5 space-y-1 text-rose-900/90 font-medium">
                      <li><strong>Cuello de botella (Lead Time):</strong> Se requieren <strong className="font-mono">{currentSelectedProduct.productionDays} días hábiles</strong> de manufactura para abastecer el almacén.</li>
                      <li><strong>Riesgo de Quiebre Total:</strong> Si no se emite una orden de producción hoy, el inventario se agotará por completo antes de que llegue el nuevo lote.</li>
                    </ul>
                  </div>
                </div>

                {/* Main letter content */}
                <div className="space-y-3.5 text-justify text-[10px] leading-relaxed text-gray-800 border-t border-gray-150 pt-4 whitespace-pre-line font-serif italic">
                  <div className="text-[9px] font-sans font-extrabold uppercase text-slate-400 not-italic mb-1 font-mono">
                    Carta Resumen de Alerta Directiva redactada por IA:
                  </div>
                  {generatedLetter}
                </div>

                {/* Signature zone */}
                <div className="pt-8 mt-6 border-t border-gray-200/80 grid grid-cols-2 gap-8 text-[9px] font-sans text-gray-500 font-semibold">
                  <div className="space-y-0.5">
                    <p className="text-gray-400 text-[8px] uppercase font-mono">Generador Automático:</p>
                    <p className="border-t border-gray-300 pt-1 font-extrabold text-gray-800">Asistente Inteligente CalzaPro ERP</p>
                    <p className="text-[8px] font-mono text-gray-400">Sincronizado vía Gemini Pro API</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-gray-400 text-[8px] uppercase font-mono">Supervisor Autorizante:</p>
                    <p className="border-t border-gray-300 pt-1 font-extrabold text-gray-800 truncate" title="medroavargas@gmail.com">
                      medroavargas@gmail.com
                    </p>
                    <p className="text-[8px] font-mono text-gray-400">Enlace de Turno Activo</p>
                  </div>
                </div>

              </div>

            </div>

            {/* Action panel */}
            <div className="p-4 bg-slate-50 border-t border-gray-250 flex items-center justify-between">
              <span className="text-[9.5px] text-gray-500 font-mono">El reporte PDF se ajusta automáticamente para impresión de carta corporativa estándar.</span>
              
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-gray-950 hover:bg-slate-900 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-500" />
                  <span>Imprimir Reporte</span>
                </button>
                <button
                  onClick={() => {
                    showToast("Descarga de PDF de Alerta de Seguridad simulada con éxito.", "success");
                    setShowPDFModal(false);
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-950" />
                  <span>Descargar PDF</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
