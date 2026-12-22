import { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  Columns3,
  CreditCard,
  Download,
  Eye,
  Info,
  Minus,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  Appointment,
  BillLineItem,
  BillRecord,
  Client,
  InventoryItem,
  SalonService,
  SalonSetupConfig,
  StaffMember,
} from '../types';
import { BillStatusBadge } from '../components/StatusBadge';
import { formatBillNumber } from '../utils/invoiceFormat';

interface BillingPageProps {
  bills: BillRecord[];
  clients: Client[];
  services: SalonService[];
  inventory: InventoryItem[];
  staff: StaffMember[];
  salonSetup: SalonSetupConfig;
  draftAppointment?: Appointment | null;
  externalOpenNewBill?: boolean;
  initialSearch?: { query: string; ts: number } | null;
  onConsumeDraftAppointment?: () => void;
  onConsumeExternalNewBill?: () => void;
  onCreateBill: (
    bill: Omit<BillRecord, 'id' | 'billNo' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => void;
  onRefundBill: (billId: string) => void;
}

function getClientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function BillingPage({
  bills,
  clients,
  services,
  inventory,
  staff,
  salonSetup,
  draftAppointment,
  externalOpenNewBill,
  initialSearch,
  onConsumeDraftAppointment,
  onConsumeExternalNewBill,
  onCreateBill,
  onRefundBill,
}: BillingPageProps) {
  const [activeTab, setActiveTab] = useState<'Bills' | 'New bill'>('Bills');
  const [quickSearch, setQuickSearch] = useState('');
  const [billNoFilter, setBillNoFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Partial' | 'Refunded'>('All');
  const [showAuditCols, setShowAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [selectedBill, setSelectedBill] = useState<BillRecord | null>(null);

  // New Bill Builder State
  const defaultClient = clients.find((c) => c.name === 'Priya Sharma') || clients[0];
  const defaultService = services.find((s) => s.name === 'Haircut & Blow-dry') || services[0];
  const defaultStaffName = staff[0]?.name || 'Ananya Rao';

  const [linkedAppointmentId, setLinkedAppointmentId] = useState<string | undefined>(undefined);
  const [posClientName, setPosClientName] = useState(defaultClient?.name || '');
  const [posMobile, setPosMobile] = useState(defaultClient?.mobile || '');
  const [posItems, setPosItems] = useState<BillLineItem[]>(() =>
    defaultService
      ? [
          {
            id: 'li-init',
            type: 'service',
            name: defaultService.name,
            staffName: defaultStaffName,
            qty: 1,
            unitPrice: defaultService.price,
          },
        ]
      : []
  );
  const [catalogType, setCatalogType] = useState<'service' | 'product'>('service');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [posDiscountPct, setPosDiscountPct] = useState(0);
  const [posSplitMode, setPosSplitMode] = useState(false);
  const [posPayPrimary, setPosPayPrimary] = useState(
    salonSetup.paymentModes[1] || salonSetup.paymentModes[0] || 'UPI'
  );
  const [posPaySecondary, setPosPaySecondary] = useState(salonSetup.paymentModes[0] || 'Cash');
  const [posInvoiceStatus, setPosInvoiceStatus] = useState<'Paid' | 'Pending' | 'Partial'>('Paid');
  const [posError, setPosError] = useState('');
  const [discountCapNotice, setDiscountCapNotice] = useState('');

  useEffect(() => {
    if (initialSearch?.query) {
      setActiveTab('Bills');
      setQuickSearch(initialSearch.query);
      setPage(1);
    }
  }, [initialSearch]);

  useEffect(() => {
    if (externalOpenNewBill) {
      setActiveTab('New bill');
      onConsumeExternalNewBill?.();
    }
  }, [externalOpenNewBill, onConsumeExternalNewBill]);

  useEffect(() => {
    if (!salonSetup.paymentModes.includes(posPayPrimary) && salonSetup.paymentModes[0]) {
      setPosPayPrimary(salonSetup.paymentModes[0]);
    }
    if (!salonSetup.paymentModes.includes(posPaySecondary) && salonSetup.paymentModes[0]) {
      setPosPaySecondary(salonSetup.paymentModes[0]);
    }
  }, [salonSetup.paymentModes, posPayPrimary, posPaySecondary]);

  useEffect(() => {
    if (posDiscountPct > salonSetup.maxStaffDiscountPct) {
      setPosDiscountPct(salonSetup.maxStaffDiscountPct);
      setDiscountCapNotice(
        `Discount adjusted to ${salonSetup.maxStaffDiscountPct}% max staff limit.`
      );
    }
  }, [salonSetup.maxStaffDiscountPct, posDiscountPct]);

  useEffect(() => {
    if (!draftAppointment) return;
    setActiveTab('New bill');
    setLinkedAppointmentId(draftAppointment.id);
    setPosClientName(draftAppointment.clientName);
    setPosMobile(draftAppointment.phone);

    const mappedItems: BillLineItem[] = draftAppointment.services.map((srvName, idx) => {
      const matched = services.find((s) => s.name === srvName);
      return {
        id: `li-apt-${draftAppointment.id}-${idx}-${Date.now()}`,
        type: 'service',
        name: srvName,
        staffName: draftAppointment.stylist || staff[0]?.name || 'Ananya Rao',
        qty: 1,
        unitPrice:
          matched?.price ??
          Math.round(
            draftAppointment.estimatedTotal / Math.max(1, draftAppointment.services.length)
          ),
      };
    });

    if (mappedItems.length > 0) {
      setPosItems(mappedItems);
    }
    setPosDiscountPct(0);
    setPosInvoiceStatus('Paid');
    setPosError('');
    onConsumeDraftAppointment?.();
  }, [draftAppointment, services, staff, onConsumeDraftAppointment]);

  const retailProducts = useMemo(
    () => inventory.filter((i) => i.sellingPrice !== null && i.inStock > 0),
    [inventory]
  );

  const filteredCatalogServices = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    );
  }, [services, catalogSearch]);

  const filteredCatalogProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return retailProducts;
    return retailProducts.filter(
      (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );
  }, [retailProducts, catalogSearch]);

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (quickSearch.trim()) {
        const q = quickSearch.trim().toLowerCase();
        const matchesQuick =
          b.billNo.toLowerCase().includes(q) ||
          b.clientName.toLowerCase().includes(q) ||
          b.mobile.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''));
        if (!matchesQuick) return false;
      }
      if (billNoFilter.trim() && !b.billNo.toLowerCase().includes(billNoFilter.trim().toLowerCase())) {
        return false;
      }
      if (dateFilter && b.dateISO !== dateFilter) return false;
      if (
        clientFilter.trim() &&
        !b.clientName.toLowerCase().includes(clientFilter.trim().toLowerCase()) &&
        !b.mobile.replace(/\s+/g, '').includes(clientFilter.trim().replace(/\s+/g, ''))
      ) {
        return false;
      }
      return true;
    });
  }, [bills, statusFilter, quickSearch, billNoFilter, dateFilter, clientFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBills.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedBills = filteredBills.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const summary = useMemo(() => {
    const paidBills = bills.filter((b) => b.status === 'Paid');
    const refundedBills = bills.filter((b) => b.status === 'Refunded');
    const paidSum = paidBills.reduce((s, b) => s + b.total, 0);
    const refundSum = refundedBills.reduce((s, b) => s + b.total, 0);
    return {
      totalCount: bills.length,
      paidCount: paidBills.length,
      pendingCount: bills.filter((b) => b.status === 'Pending').length,
      partialCount: bills.filter((b) => b.status === 'Partial').length,
      refundedCount: refundedBills.length,
      paidSum,
      refundSum,
    };
  }, [bills]);

  // Live Next Invoice Number Preview from Settings / Salon Setup
  const nextBillNoPreview = useMemo(() => {
    let seq = bills.length + 1;
    let candidate = formatBillNumber(
      salonSetup.billNumberFormat,
      seq,
      salonSetup.reportingYear
    );
    while (bills.some((b) => b.billNo === candidate)) {
      seq += 1;
      candidate = formatBillNumber(
        salonSetup.billNumberFormat,
        seq,
        salonSetup.reportingYear
      );
    }
    return candidate;
  }, [bills, salonSetup.billNumberFormat, salonSetup.reportingYear]);

  // POS Totals
  const subtotal = useMemo(
    () => posItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
    [posItems]
  );
  const effectiveDiscountPct = Math.min(posDiscountPct, salonSetup.maxStaffDiscountPct);
  const discountAmount = Math.round((subtotal * effectiveDiscountPct) / 100);
  const taxable = Math.max(0, subtotal - discountAmount);
  const gstAmount = salonSetup.chargeGst ? Math.round(taxable * 0.18 * 100) / 100 : 0;
  const grandTotal = Math.round((taxable + gstAmount) * 100) / 100;

  const handleAddLineItem = (type: 'service' | 'product', itemName: string) => {
    if (type === 'service') {
      const srv = services.find((s) => s.name === itemName);
      if (!srv) return;
      setPosItems((prev) => {
        const existing = prev.find((p) => p.type === 'service' && p.name === srv.name);
        if (existing) {
          return prev.map((p) => (p.id === existing.id ? { ...p, qty: p.qty + 1 } : p));
        }
        return [
          ...prev,
          {
            id: `li-${Date.now()}-${Math.random()}`,
            type: 'service',
            name: srv.name,
            staffName:
              staff.find((st) => st.name.startsWith(srv.doneBy[0] || ''))?.name ||
              staff[0]?.name ||
              'Ananya Rao',
            qty: 1,
            unitPrice: srv.price,
          },
        ];
      });
    } else {
      const prod = retailProducts.find((p) => p.name === itemName);
      if (!prod || prod.sellingPrice === null) return;
      setPosItems((prev) => {
        const existing = prev.find((p) => p.type === 'product' && p.name === prod.name);
        if (existing) {
          return prev.map((p) => (p.id === existing.id ? { ...p, qty: p.qty + 1 } : p));
        }
        return [
          ...prev,
          {
            id: `li-${Date.now()}-${Math.random()}`,
            type: 'product',
            name: prod.name,
            staffName: staff[0]?.name || 'Ananya Rao',
            qty: 1,
            unitPrice: prod.sellingPrice!,
          },
        ];
      });
    }
  };

  const resolveBillDetails = (bill: BillRecord) => {
    const cleanPhone = bill.mobile.replace(/\D/g, '');
    const matchedClient = clients.find((c) => {
      const cPhone = c.mobile.replace(/\D/g, '');
      return (
        (cleanPhone && cPhone === cleanPhone) ||
        c.name.trim().toLowerCase() === bill.clientName.trim().toLowerCase()
      );
    });

    const serviceItems = (bill.items ?? [])
      .filter((it) => it.type === 'service')
      .map((it) => {
        const srv = services.find((s) => s.name === it.name);
        return {
          ...it,
          durationMin: srv?.durationMin ?? null,
          category: srv?.category ?? 'Service',
          lineTotal: Math.round(it.qty * it.unitPrice * 100) / 100,
        };
      });

    const productItems = (bill.items ?? [])
      .filter((it) => it.type === 'product')
      .map((it) => {
        const inv = inventory.find((p) => p.name === it.name);
        return {
          ...it,
          brand: inv?.brand ?? 'Retail',
          unit: inv?.unit ?? 'piece',
          lineTotal: Math.round(it.qty * it.unitPrice * 100) / 100,
        };
      });

    const servicesSubtotal = serviceItems.reduce((s, it) => s + it.lineTotal, 0);
    const productsSubtotal = productItems.reduce((s, it) => s + it.lineTotal, 0);
    const rawSubtotal =
      typeof bill.subtotal === 'number'
        ? bill.subtotal
        : serviceItems.length + productItems.length > 0
          ? servicesSubtotal + productsSubtotal
          : bill.total;

    const discountPct = bill.discountPct ?? 0;
    const discountAmount =
      typeof bill.discountAmount === 'number'
        ? bill.discountAmount
        : Math.round(((rawSubtotal * discountPct) / 100) * 100) / 100;

    const isGstApplied = bill.gstApplied ?? salonSetup.chargeGst;
    const taxableValue = Math.max(0, Math.round((rawSubtotal - discountAmount) * 100) / 100);
    const gstAmount = isGstApplied
      ? typeof bill.gstAmount === 'number'
        ? bill.gstAmount
        : Math.round(taxableValue * 0.18 * 100) / 100
      : 0;
    const cgstAmount = Math.round((gstAmount / 2) * 100) / 100;
    const sgstAmount = Math.round((gstAmount - cgstAmount) * 100) / 100;

    return {
      matchedClient,
      serviceItems,
      productItems,
      servicesSubtotal,
      productsSubtotal,
      subtotal: rawSubtotal,
      discountPct,
      discountAmount,
      taxableValue,
      isGstApplied,
      gstPct: isGstApplied ? 18 : 0,
      gstAmount,
      cgstAmount,
      sgstAmount,
      gstin: (bill.gstin ?? salonSetup.gstin).trim().toUpperCase(),
    };
  };

  const formatInr = (val: number) =>
    `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const handleDownloadReceipt = (bill: BillRecord) => {
    const details = resolveBillDetails(bill);
    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const serviceRowsHtml = details.serviceItems
      .map(
        (it) => `<tr>
          <td><strong>${escapeHtml(it.name)}</strong><br><span class="muted">Stylist: ${escapeHtml(it.staffName)}</span></td>
          <td class="num">${it.qty}${it.durationMin ? ` &times; ${it.durationMin} min` : ''}</td>
          <td class="num">${formatInr(it.unitPrice)}</td>
          <td class="num">${formatInr(it.lineTotal)}</td>
        </tr>`
      )
      .join('');

    const productRowsHtml = details.productItems
      .map(
        (it) => `<tr>
          <td><strong>${escapeHtml(it.name)}</strong><br><span class="muted">${escapeHtml(it.brand)} &middot; Sold by ${escapeHtml(it.staffName)}</span></td>
          <td class="num">${it.qty} ${escapeHtml(it.unit)}</td>
          <td class="num">${formatInr(it.unitPrice)}</td>
          <td class="num">${formatInr(it.lineTotal)}</td>
        </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Tax Invoice ${escapeHtml(bill.billNo)} - ${escapeHtml(salonSetup.businessName)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #35272D; margin: 32px; background: #fff; }
    .invoice { max-width: 760px; margin: 0 auto; border: 1px solid #EADFDA; border-radius: 12px; padding: 28px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #672039; padding-bottom: 16px; margin-bottom: 18px; }
    .brand { font-size: 20px; font-weight: 700; color: #672039; margin: 0 0 4px; }
    .muted { color: #786A70; font-size: 12px; }
    .meta { text-align: right; font-size: 12px; }
    .meta .no { font-size: 14px; font-weight: 700; color: #852C49; font-family: monospace; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #F8F0ED; border: 1px solid #EADFDA; border-radius: 8px; padding: 14px; margin-bottom: 20px; font-size: 12px; }
    h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #852C49; margin: 16px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 14px; }
    th { text-align: left; background: #F5E9E7; color: #4B2635; padding: 8px 10px; border-bottom: 1px solid #EADFDA; font-size: 11px; text-transform: uppercase; }
    td { padding: 8px 10px; border-bottom: 1px solid #EADFDA; vertical-align: top; }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .totals { width: 320px; margin-left: auto; border: 1px solid #EADFDA; border-radius: 8px; padding: 12px 14px; font-size: 12px; background: #FAF3F0; }
    .row { display: flex; justify-content: space-between; padding: 4px 0; }
    .final { border-top: 2px solid #672039; margin-top: 8px; padding-top: 8px; font-size: 15px; font-weight: 700; color: #672039; }
    @media print { body { margin: 0; } .invoice { border: none; } }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div>
        <div class="brand">${escapeHtml(salonSetup.businessName)}</div>
        <div class="muted">${escapeHtml(salonSetup.invoiceAddress)}</div>
        ${details.gstin ? `<div class="muted">GSTIN: ${escapeHtml(details.gstin)}</div>` : ''}
      </div>
      <div class="meta">
        <div style="font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#786A70;">Tax Invoice</div>
        <div class="no">${escapeHtml(bill.billNo)}</div>
        <div>Invoice Date: <strong>${escapeHtml(bill.dateLabel)}</strong></div>
        <div>Payment Mode: ${escapeHtml(bill.paidBy)} &middot; Status: <strong>${escapeHtml(bill.status)}</strong></div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="muted" style="font-weight:600;text-transform:uppercase;margin-bottom:4px;">Billed To (Customer)</div>
        <div style="font-size:14px;font-weight:700;">${escapeHtml(bill.clientName)}</div>
        <div>Contact: ${escapeHtml(bill.mobile)}</div>
        ${details.matchedClient?.gender ? `<div>Gender: ${escapeHtml(details.matchedClient.gender)}</div>` : ''}
        ${details.matchedClient?.birthday && details.matchedClient.birthday !== '—' ? `<div>Birthday: ${escapeHtml(details.matchedClient.birthday)}</div>` : ''}
      </div>
      <div>
        <div class="muted" style="font-weight:600;text-transform:uppercase;margin-bottom:4px;">Invoice Details</div>
        <div>Invoice No.: <strong>${escapeHtml(bill.billNo)}</strong></div>
        <div>Invoice Date: ${escapeHtml(bill.dateLabel)}</div>
        <div>Generated: ${escapeHtml(bill.createdAt)}</div>
        ${details.matchedClient?.lastVisit ? `<div>Last Recorded Visit: ${escapeHtml(details.matchedClient.lastVisit)}</div>` : ''}
      </div>
    </div>

    ${
      details.serviceItems.length > 0
        ? `<h3>Services Rendered</h3>
           <table>
             <thead><tr><th>Service &amp; Stylist</th><th class="num">Qty / Duration</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead>
             <tbody>${serviceRowsHtml}</tbody>
           </table>`
        : ''
    }

    ${
      details.productItems.length > 0
        ? `<h3>Products Purchased</h3>
           <table>
             <thead><tr><th>Product</th><th class="num">Qty</th><th class="num">Unit Price</th><th class="num">Total Amount</th></tr></thead>
             <tbody>${productRowsHtml}</tbody>
           </table>`
        : ''
    }

    <div class="totals">
      ${details.serviceItems.length > 0 && details.productItems.length > 0 ? `<div class="row"><span>Services Subtotal</span><span>${formatInr(details.servicesSubtotal)}</span></div><div class="row"><span>Products Subtotal</span><span>${formatInr(details.productsSubtotal)}</span></div>` : ''}
      <div class="row"><span>Subtotal</span><strong>${formatInr(details.subtotal)}</strong></div>
      <div class="row"><span>Discount (${details.discountPct}%)</span><span>${details.discountAmount > 0 ? '-' : ''}${formatInr(details.discountAmount)}</span></div>
      <div class="row"><span>Taxable Value</span><span>${formatInr(details.taxableValue)}</span></div>
      ${
        details.isGstApplied
          ? `<div class="row"><span>CGST (9%)</span><span>${formatInr(details.cgstAmount)}</span></div>
             <div class="row"><span>SGST (9%)</span><span>${formatInr(details.sgstAmount)}</span></div>
             <div class="row"><span>Total GST (${details.gstPct}%)</span><strong>${formatInr(details.gstAmount)}</strong></div>`
          : `<div class="row"><span>GST (0% Exempt)</span><span>₹0.00</span></div>`
      }
      <div class="row final"><span>Final Amount</span><span>${formatInr(bill.total)}</span></div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${bill.billNo.replace(/[^\w-]+/g, '_')}_invoice.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetPosBuilder = () => {
    setLinkedAppointmentId(undefined);
    setPosClientName('');
    setPosMobile('');
    setPosItems([]);
    setPosDiscountPct(0);
    setDiscountCapNotice('');
    setPosSplitMode(false);
    setPosInvoiceStatus('Paid');
    setPosError('');
  };

  const handleSaveNewBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posClientName.trim() || !posMobile.trim()) {
      setPosError('Client name and mobile number are required.');
      return;
    }
    if (posItems.length === 0) {
      setPosError('Add at least one service or product line item.');
      return;
    }
    if (posDiscountPct > salonSetup.maxStaffDiscountPct) {
      setPosError(
        `Discount exceeds staff limit (${salonSetup.maxStaffDiscountPct}% configured in Settings).`
      );
      return;
    }

    const paidByLabel =
      posSplitMode && posPayPrimary !== posPaySecondary
        ? `${posPayPrimary} + ${posPaySecondary}`
        : posPayPrimary;

    onCreateBill({
      dateLabel: '10 Dec 2026',
      dateISO: '2026-12-10',
      clientName: posClientName.trim(),
      mobile: posMobile.trim(),
      paidBy: paidByLabel,
      total: grandTotal,
      status: posInvoiceStatus,
      appointmentId: linkedAppointmentId,
      items: posItems,
      subtotal,
      discountPct: effectiveDiscountPct,
      discountAmount,
      gstAmount,
      gstApplied: salonSetup.chargeGst,
      gstin: salonSetup.gstin.trim() || undefined,
    });

    resetPosBuilder();
    setActiveTab('Bills');
  };

  const renderPaymentIcon = (mode: string) => {
    const m = mode.toLowerCase();
    if (m.includes('cash')) return <Banknote className="h-3.5 w-3.5" />;
    if (m.includes('upi')) return <Smartphone className="h-3.5 w-3.5" />;
    return <CreditCard className="h-3.5 w-3.5" />;
  };

  return (
    <div className="space-y-5">
      <div className="space-y-5 print:hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#35272D] dark:text-[#F4EDEF]">
              Billing &amp; POS
            </h1>
            <span
              title="Every bill settles immediately. Stock, client history, and staff incentives sync on save."
              className="text-[#786A70] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#786A70] dark:text-[#C2AEB5]">
            Split-screen POS checkout and invoice ledger. Stock, client history, and staff incentives update when you save.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#F8F0ED] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740] self-start">
          <button
            type="button"
            onClick={() => setActiveTab('Bills')}
            className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'Bills'
                ? 'bg-white dark:bg-[#2D2429] text-[#35272D] dark:text-[#F4EDEF] shadow-xs'
                : 'text-[#786A70] dark:text-[#C2AEB5]'
            }`}
          >
            Past Invoices ({bills.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('New bill')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'New bill'
                ? 'bg-[#852C49] text-white dark:bg-[#D49AA8] dark:text-[#211B1E]'
                : 'text-[#786A70] dark:text-[#C2AEB5]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New bill</span>
          </button>
        </div>
      </div>

      {activeTab === 'Bills' ? (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
            <div className="portal-card p-4 sm:p-5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740]">
              <div className="text-xs text-[#786A70] dark:text-[#C2AEB5]">Total collected (ledger)</div>
              <div className="mt-1.5 text-xl font-display font-semibold font-mono-tabular text-[#35272D] dark:text-[#F4EDEF]">
                ₹{summary.paidSum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="portal-card p-4 sm:p-5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740]">
              <div className="text-xs text-[#786A70] dark:text-[#C2AEB5]">Paid bills</div>
              <div className="mt-1.5 text-xl font-display font-semibold font-mono-tabular text-[#35272D] dark:text-[#F4EDEF]">
                {summary.paidCount}
              </div>
            </div>
            <div className="portal-card p-4 sm:p-5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740]">
              <div className="text-xs text-[#786A70] dark:text-[#C2AEB5]">Refunded</div>
              <div className="mt-1.5 text-xl font-display font-semibold font-mono-tabular text-[#A64F59] dark:text-[#E59AA2]">
                ₹{summary.refundSum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="portal-card p-4 sm:p-5 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740]">
              <div className="text-xs text-[#786A70] dark:text-[#C2AEB5]">Active bill format</div>
              <div className="mt-1.5 text-sm font-mono-tabular font-medium text-[#852C49] dark:text-[#D49AA8] truncate">
                {salonSetup.billNumberFormat}
              </div>
              <div className="mt-0.5 text-[11px] font-mono-tabular text-[#786A70] truncate">
                Next: {nextBillNoPreview}
              </div>
            </div>
          </div>

          {/* Search & Payment Status Filter Pills */}
          <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 flex-1 min-w-0 sm:min-w-[240px]">
              <div className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-sm">
                <Search className="h-4 w-4 text-[#786A70] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => {
                    setQuickSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search invoice no., client name or mobile..."
                  className="w-full min-h-[40px] sm:min-h-0 pl-9 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-[#382B32] border border-[#DCCBC8] dark:border-[#493740] text-[#35272D] dark:text-[#F4EDEF] placeholder:text-[#A39599] focus:outline-none focus:border-[#852C49]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 sm:flex-wrap" role="tablist" aria-label="Payment status filter">
                {(['All', 'Paid', 'Pending', 'Partial', 'Refunded'] as const).map((st) => {
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setStatusFilter(st);
                        setPage(1);
                      }}
                      className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#852C49] text-white border-[#852C49] dark:bg-[#D49AA8] dark:text-[#211B1E] dark:border-[#D49AA8]'
                          : 'bg-[#F5E9E7] dark:bg-[#382B32] text-[#786A70] dark:text-[#C2AEB5] border-[#EADFDA] dark:border-[#493740] hover:border-[#DCCBC8]'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAuditCols((v) => !v)}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#EADFDA] dark:border-[#493740] bg-[#F5E9E7] dark:bg-[#382B32] text-[#786A70] dark:text-[#C2AEB5] whitespace-nowrap"
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>{showAuditCols ? 'Compact columns' : 'Show audit columns'}</span>
            </button>
          </div>

          {/* Past Invoices Table */}
          <div className="portal-card rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] overflow-hidden">
            <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F8F0ED] dark:bg-[#382B32] border-b border-[#EADFDA] dark:border-[#493740] text-[11px] font-semibold uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]">
                    <th className="py-3 px-4 whitespace-nowrap">Invoice No.</th>
                    <th className="py-3 px-4 whitespace-nowrap">Date</th>
                    <th className="py-3 px-4 whitespace-nowrap">Client</th>
                    <th className="py-3 px-4 whitespace-nowrap">Mobile</th>
                    <th className="py-3 px-4 whitespace-nowrap">Paid by</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Total</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    {showAuditCols && (
                      <>
                        <th className="py-3 px-4 whitespace-nowrap">Created at</th>
                        <th className="py-3 px-4 whitespace-nowrap">Created by</th>
                        <th className="py-3 px-4 whitespace-nowrap">Updated at</th>
                        <th className="py-3 px-4 whitespace-nowrap">Updated by</th>
                      </>
                    )}
                    <th className="py-3 px-4 text-right whitespace-nowrap">Receipt Actions</th>
                  </tr>
                  <tr className="bg-[#FAF3F0] dark:bg-[#2D2429] border-b border-[#EADFDA] dark:border-[#493740]">
                    <th className="py-1.5 px-4">
                      <input
                        type="text"
                        value={billNoFilter}
                        onChange={(e) => setBillNoFilter(e.target.value)}
                        placeholder="Bill no..."
                        aria-label="Filter by bill number"
                        className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                      />
                    </th>
                    <th className="py-1.5 px-4">
                      <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        aria-label="Filter by date"
                        className="px-2 py-1 text-xs font-normal rounded border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                      />
                    </th>
                    <th className="py-1.5 px-4">
                      <input
                        type="text"
                        value={clientFilter}
                        onChange={(e) => setClientFilter(e.target.value)}
                        placeholder="Client or mobile..."
                        aria-label="Filter by client"
                        className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                      />
                    </th>
                    <th colSpan={showAuditCols ? 9 : 5} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADFDA] dark:divide-[#493740]">
                  {paginatedBills.length === 0 ? (
                    <tr>
                      <td colSpan={showAuditCols ? 12 : 8} className="py-12 px-6 text-center">
                        <div className="max-w-sm mx-auto space-y-2.5">
                          <Receipt className="h-6 w-6 mx-auto text-[#786A70]" />
                          <p className="text-sm font-medium text-[#35272D] dark:text-[#F4EDEF]">
                            No bills match the current filters
                          </p>
                          <p className="text-xs text-[#786A70] dark:text-[#C2AEB5]">
                            Clear search or status filters, or create a new POS invoice.
                          </p>
                          <div className="flex items-center justify-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setQuickSearch('');
                                setBillNoFilter('');
                                setDateFilter('');
                                setClientFilter('');
                                setStatusFilter('All');
                                setPage(1);
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#EADFDA] dark:border-[#493740] bg-[#F5E9E7] dark:bg-[#382B32]"
                            >
                              Reset filters
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveTab('New bill')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#852C49] hover:bg-[#4B2635] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>New bill</span>
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedBills.map((bill) => (
                      <tr
                        key={bill.id}
                        onClick={() => setSelectedBill(bill)}
                        className="cursor-pointer hover:bg-[#FBF3F1] dark:hover:bg-[#382B32] transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono-tabular text-xs font-medium text-[#852C49] dark:text-[#D49AA8] whitespace-nowrap">
                          {bill.billNo}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#786A70] dark:text-[#C2AEB5] whitespace-nowrap tabular-nums">
                          {bill.dateLabel}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span className="h-7 w-7 rounded-full bg-[#EAD5D5] text-[#852C49] dark:bg-[#49323C] dark:text-[#D49AA8] text-[11px] font-display font-semibold flex items-center justify-center shrink-0">
                              {getClientInitials(bill.clientName)}
                            </span>
                            <span className="font-medium text-[#35272D] dark:text-[#F4EDEF]">
                              {bill.clientName}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#786A70] dark:text-[#C2AEB5] whitespace-nowrap">
                          {bill.mobile}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#35272D] dark:text-[#F4EDEF] whitespace-nowrap">
                          {bill.paidBy}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#35272D] dark:text-[#F4EDEF] whitespace-nowrap">
                          ₹{bill.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <BillStatusBadge status={bill.status} />
                        </td>
                        {showAuditCols && (
                          <>
                            <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#786A70] whitespace-nowrap">
                              {bill.createdAt}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#786A70] whitespace-nowrap">{bill.createdBy}</td>
                            <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#786A70] whitespace-nowrap">
                              {bill.updatedAt}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#786A70] whitespace-nowrap">{bill.updatedBy}</td>
                          </>
                        )}
                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedBill(bill)}
                              title="View invoice"
                              aria-label={`View invoice ${bill.billNo}`}
                              className="p-1.5 rounded-md text-[#786A70] hover:bg-[#F5E9E7] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBill(bill);
                                window.setTimeout(() => window.print(), 80);
                              }}
                              title="Print receipt"
                              aria-label={`Print receipt ${bill.billNo}`}
                              className="p-1.5 rounded-md text-[#786A70] hover:bg-[#F5E9E7] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
                            >
                              <Printer className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadReceipt(bill)}
                              title="Download receipt"
                              aria-label={`Download receipt ${bill.billNo}`}
                              className="p-1.5 rounded-md text-[#786A70] hover:bg-[#F5E9E7] hover:text-[#35272D] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-[#EADFDA] dark:border-[#493740] bg-[#F8F0ED] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-3 text-xs text-[#786A70] dark:text-[#C2AEB5]">
              <div className="tabular-nums">
                Showing {filteredBills.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filteredBills.length)} of {filteredBills.length}
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5">
                  <span>Rows</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="px-2 py-1 rounded border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                </label>
                <div className="flex items-center gap-1.5 tabular-nums">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded border border-[#EADFDA] dark:border-[#493740] bg-white dark:bg-[#2D2429] disabled:opacity-45"
                  >
                    Prev
                  </button>
                  <span>
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-2.5 py-1 rounded border border-[#EADFDA] dark:border-[#493740] bg-white dark:bg-[#2D2429] disabled:opacity-45"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Split-Screen POS Invoice Builder */
        <form onSubmit={handleSaveNewBill} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Client + Quick Selector + Line Items */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-5">
            {/* 1. Client Details */}
            <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                    1. Client details
                  </h2>
                  {linkedAppointmentId && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#F8EBD9] text-[#A47739] border border-[#E5CEAD] dark:bg-[#362A20] dark:text-[#E3B36F] dark:border-[#564331]">
                      Linked appointment
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[#786A70] hidden sm:inline">
                    Auto-fills mobile for existing clients
                  </span>
                  <button
                    type="button"
                    onClick={resetPosBuilder}
                    className="text-[11px] font-medium text-[#786A70] hover:text-[#852C49] dark:text-[#C2AEB5] dark:hover:text-[#D49AA8]"
                  >
                    Clear form
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-medium text-[#786A70] dark:text-[#C2AEB5] mb-1">
                    Client name *
                  </label>
                  <input
                    type="text"
                    required
                    list="billing-clients-list"
                    value={posClientName}
                    onChange={(e) => {
                      setPosClientName(e.target.value);
                      const found = clients.find(
                        (c) => c.name.toLowerCase() === e.target.value.toLowerCase()
                      );
                      if (found) setPosMobile(found.mobile);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32]"
                  />
                  <datalist id="billing-clients-list">
                    {clients.map((c) => (
                      <option key={c.id} value={c.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#786A70] dark:text-[#C2AEB5] mb-1">
                    Mobile *
                  </label>
                  <input
                    type="tel"
                    required
                    value={posMobile}
                    onChange={(e) => setPosMobile(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32] font-mono-tabular"
                  />
                </div>
              </div>
            </div>

            {/* 2. Fast Service & Product Catalog Selector */}
            <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
                <h2 className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  2. Services &amp; retail line items
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740]">
                    <button
                      type="button"
                      onClick={() => setCatalogType('service')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        catalogType === 'service'
                          ? 'bg-white dark:bg-[#2D2429] text-[#35272D] dark:text-[#F4EDEF] shadow-xs'
                          : 'text-[#786A70] dark:text-[#C2AEB5]'
                      }`}
                    >
                      Services ({services.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatalogType('product')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        catalogType === 'product'
                          ? 'bg-white dark:bg-[#2D2429] text-[#35272D] dark:text-[#F4EDEF] shadow-xs'
                          : 'text-[#786A70] dark:text-[#C2AEB5]'
                      }`}
                    >
                      Retail ({retailProducts.length})
                    </button>
                  </div>

                  <select
                    aria-label="Add service to bill"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddLineItem('service', e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="w-full sm:w-auto min-h-[38px] sm:min-h-0 px-2.5 py-1.5 text-xs rounded-lg border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32]"
                  >
                    <option value="" disabled>
                      + Service dropdown...
                    </option>
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} (₹{s.price.toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Add retail product to bill"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddLineItem('product', e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="w-full sm:w-auto min-h-[38px] sm:min-h-0 px-2.5 py-1.5 text-xs rounded-lg border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32]"
                  >
                    <option value="" disabled>
                      + Product dropdown...
                    </option>
                    {retailProducts.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} (₹{(p.sellingPrice ?? 0).toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Search & Clickable Quick-Pick Tiles */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#786A70] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder={
                      catalogType === 'service'
                        ? 'Filter services by name or category...'
                        : 'Filter retail products by name or brand...'
                    }
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#382B32] border border-[#DCCBC8] dark:border-[#493740]"
                  />
                </div>

                {catalogType === 'service' && filteredCatalogServices.length === 0 ? (
                  <div className="py-6 px-4 text-center text-xs rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] border border-dashed border-[#EADFDA] dark:border-[#493740] space-y-2">
                    <p className="text-[#786A70] dark:text-[#C2AEB5]">
                      No services match &ldquo;{catalogSearch}&rdquo;.
                    </p>
                    {catalogSearch && (
                      <button
                        type="button"
                        onClick={() => setCatalogSearch('')}
                        className="px-2.5 py-1 rounded border border-[#EADFDA] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#35272D] dark:text-[#F4EDEF]"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                ) : catalogType === 'product' && filteredCatalogProducts.length === 0 ? (
                  <div className="py-6 px-4 text-center text-xs rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] border border-dashed border-[#EADFDA] dark:border-[#493740] space-y-2">
                    <p className="text-[#786A70] dark:text-[#C2AEB5]">
                      {retailProducts.length === 0
                        ? 'No in-stock retail products with a selling price are configured.'
                        : `No retail products match "${catalogSearch}".`}
                    </p>
                    {catalogSearch && (
                      <button
                        type="button"
                        onClick={() => setCatalogSearch('')}
                        className="px-2.5 py-1 rounded border border-[#EADFDA] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-[#35272D] dark:text-[#F4EDEF]"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-0.5">
                    {catalogType === 'service'
                      ? filteredCatalogServices.map((srv) => (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => handleAddLineItem('service', srv.name)}
                            className="text-left p-2.5 rounded-lg border border-[#EADFDA] dark:border-[#493740] bg-[#F5E9E7] dark:bg-[#382B32] hover:border-[#852C49] dark:hover:border-[#D49AA8] transition-colors flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[#35272D] dark:text-[#F4EDEF] truncate">
                                {srv.name}
                              </div>
                              <div className="text-[11px] text-[#786A70]">
                                {srv.category} · {srv.durationMin}m
                              </div>
                            </div>
                            <span className="font-mono-tabular text-xs font-semibold text-[#852C49] dark:text-[#D49AA8] shrink-0">
                              + ₹{srv.price.toLocaleString('en-IN')}
                            </span>
                          </button>
                        ))
                      : filteredCatalogProducts.map((prod) => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => handleAddLineItem('product', prod.name)}
                            className="text-left p-2.5 rounded-lg border border-[#EADFDA] dark:border-[#493740] bg-[#F5E9E7] dark:bg-[#382B32] hover:border-[#852C49] dark:hover:border-[#D49AA8] transition-colors flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[#35272D] dark:text-[#F4EDEF] truncate">
                                {prod.name}
                              </div>
                              <div className="text-[11px] text-[#786A70] tabular-nums">
                                {prod.brand} · {prod.inStock} left
                              </div>
                            </div>
                            <span className="font-mono-tabular text-xs font-semibold text-[#852C49] dark:text-[#D49AA8] shrink-0">
                              + ₹{prod.sellingPrice?.toLocaleString('en-IN')}
                            </span>
                          </button>
                        ))}
                  </div>
                )}
              </div>

              {/* Added Cart Line Items */}
              <div className="pt-3 border-t border-[#EADFDA] dark:border-[#493740]">
                <div className="flex items-center justify-between text-xs font-semibold text-[#786A70] dark:text-[#C2AEB5] mb-2">
                  <span>Current Bill Items ({posItems.length})</span>
                  <span>Unit &amp; Line Total</span>
                </div>

                {posItems.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#786A70] rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] border border-dashed border-[#EADFDA] dark:border-[#493740]">
                    Select a service or retail product above to add it to this bill.
                  </div>
                ) : (
                  <div className="divide-y divide-[#EADFDA] dark:divide-[#493740]">
                    {posItems.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm text-[#35272D] dark:text-[#F4EDEF]">
                              {item.name}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#F8F0ED] text-[#786A70] dark:bg-[#382B32] dark:text-[#C2AEB5]">
                              {item.type === 'service' ? 'Service' : 'Retail'}
                            </span>
                          </div>
                          <div className="text-[#786A70] dark:text-[#C2AEB5] mt-1 flex items-center gap-1.5">
                            <span>Staff credit:</span>
                            <select
                              value={item.staffName}
                              onChange={(e) =>
                                setPosItems((prev) =>
                                  prev.map((p) =>
                                    p.id === item.id ? { ...p, staffName: e.target.value } : p
                                  )
                                )
                              }
                              className="px-2 py-0.5 rounded border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32]"
                            >
                              {staff.map((st) => (
                                <option key={st.id} value={st.name}>
                                  {st.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="inline-flex items-center rounded-lg border border-[#EADFDA] dark:border-[#493740] bg-[#F8F0ED] dark:bg-[#382B32]">
                            <button
                              type="button"
                              onClick={() =>
                                setPosItems((prev) =>
                                  prev.map((p) =>
                                    p.id === item.id ? { ...p, qty: Math.max(1, p.qty - 1) } : p
                                  )
                                )
                              }
                              aria-label={`Decrease ${item.name} quantity`}
                              className="p-1.5 text-[#786A70] hover:text-[#35272D]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2 font-mono-tabular font-medium text-[#35272D] dark:text-[#F4EDEF]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setPosItems((prev) =>
                                  prev.map((p) =>
                                    p.id === item.id ? { ...p, qty: p.qty + 1 } : p
                                  )
                                )
                              }
                              aria-label={`Increase ${item.name} quantity`}
                              className="p-1.5 text-[#786A70] hover:text-[#35272D]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-mono-tabular font-semibold text-sm text-[#35272D] dark:text-[#F4EDEF] min-w-[76px] text-right">
                            ₹{(item.qty * item.unitPrice).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPosItems((prev) => prev.filter((p) => p.id !== item.id))}
                            className="p-1.5 rounded text-[#786A70] hover:text-[#A64F59]"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sticky Invoice Summary Card */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 rounded-xl bg-white dark:bg-[#2D2429] border border-[#EADFDA] dark:border-[#493740] p-4 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#EADFDA] dark:border-[#493740]">
              <div className="min-w-0">
                <h2 className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  3. Invoice Summary
                </h2>
                <p className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] truncate">
                  {posClientName || 'Walk-in Client'} · {posItems.length} items
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono-tabular">
                  <span className="px-2 py-0.5 rounded bg-[#EAD5D5] text-[#852C49] dark:bg-[#49323C] dark:text-[#D49AA8] font-medium">
                    Next: {nextBillNoPreview}
                  </span>
                  {salonSetup.gstin.trim() && (
                    <span className="text-[#786A70] dark:text-[#C2AEB5]">
                      GSTIN: {salonSetup.gstin.trim().toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <Receipt className="h-4 w-4 text-[#852C49] dark:text-[#D49AA8] shrink-0 mt-0.5" />
            </div>

            {posError && (
              <div className="p-3 rounded-lg bg-[#F9EAEC] dark:bg-[#3B2329] border border-[#E5C1C6] text-xs text-[#A64F59] dark:text-[#E59AA2]">
                {posError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#786A70] dark:text-[#C2AEB5]">Subtotal</span>
                <span className="font-mono-tabular font-medium text-[#35272D] dark:text-[#F4EDEF]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[#786A70] dark:text-[#C2AEB5]">
                    Discount % (max {salonSetup.maxStaffDiscountPct}%)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={salonSetup.maxStaffDiscountPct}
                      value={posDiscountPct}
                      onChange={(e) => {
                        const raw = Math.max(0, Number(e.target.value) || 0);
                        if (raw > salonSetup.maxStaffDiscountPct) {
                          setPosDiscountPct(salonSetup.maxStaffDiscountPct);
                          setDiscountCapNotice(
                            `Capped at ${salonSetup.maxStaffDiscountPct}% max staff discount (Settings).`
                          );
                        } else {
                          setPosDiscountPct(raw);
                          setDiscountCapNotice('');
                        }
                        if (posError.toLowerCase().includes('discount')) {
                          setPosError('');
                        }
                      }}
                      className="w-16 px-2 py-1 text-right rounded border border-[#DCCBC8] dark:border-[#493740] bg-white dark:bg-[#382B32] font-mono-tabular"
                    />
                    {discountAmount > 0 && (
                      <span className="font-mono-tabular text-[#53765F] dark:text-[#91C49D]">
                        -₹{discountAmount.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>
                {discountCapNotice && (
                  <p className="text-[11px] text-[#A47739] dark:text-[#E3B36F]">
                    {discountCapNotice}
                  </p>
                )}
              </div>

              {salonSetup.chargeGst ? (
                <div className="flex items-center justify-between">
                  <span className="text-[#786A70] dark:text-[#C2AEB5]">
                    GST / Tax (18%)
                  </span>
                  <span className="font-mono-tabular text-[#35272D] dark:text-[#F4EDEF]">
                    ₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-[#786A70] dark:text-[#C2AEB5]">
                    GST / Tax (Off in Settings)
                  </span>
                  <span className="font-mono-tabular text-[#786A70] dark:text-[#C2AEB5]">
                    ₹0.00
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-[#EADFDA] dark:border-[#493740] flex items-baseline justify-between">
                <span className="text-sm font-display font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                  Grand Total
                </span>
                <span className="text-3xl font-display font-semibold font-mono-tabular text-[#852C49] dark:text-[#D49AA8]">
                  ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Payment Mode Pills */}
            <div className="space-y-3 pt-3 border-t border-[#EADFDA] dark:border-[#493740] text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#35272D] dark:text-[#C2AEB5]">Payment mode</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#786A70] dark:text-[#C2AEB5]">
                  <input
                    type="checkbox"
                    checked={posSplitMode}
                    onChange={(e) => setPosSplitMode(e.target.checked)}
                  />
                  <span>Split payment</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {salonSetup.paymentModes.map((mode) => {
                  const selected = posPayPrimary === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPosPayPrimary(mode)}
                      className={`flex-1 min-w-[82px] min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-[#852C49] text-white border-[#852C49] dark:bg-[#D49AA8] dark:text-[#211B1E] dark:border-[#D49AA8]'
                          : 'bg-[#F5E9E7] dark:bg-[#382B32] border-[#EADFDA] dark:border-[#493740] text-[#35272D] dark:text-[#F4EDEF] hover:border-[#DCCBC8]'
                      }`}
                    >
                      {renderPaymentIcon(mode)}
                      <span>{mode}</span>
                    </button>
                  );
                })}
              </div>

              {posSplitMode && (
                <div className="space-y-1.5 pt-1">
                  <span className="block text-[11px] text-[#786A70]">Secondary split mode</span>
                  <div className="flex flex-wrap gap-2">
                    {salonSetup.paymentModes.map((mode) => {
                      const selected = posPaySecondary === mode;
                      return (
                        <button
                          key={`sec-${mode}`}
                          type="button"
                          onClick={() => setPosPaySecondary(mode)}
                          className={`flex-1 min-w-[82px] min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            selected
                              ? 'bg-[#672039] text-white border-[#672039] dark:bg-[#B98291] dark:text-[#211B1E] dark:border-[#B98291]'
                              : 'bg-[#F5E9E7] dark:bg-[#382B32] border-[#EADFDA] dark:border-[#493740] text-[#786A70] dark:text-[#F4EDEF]'
                          }`}
                        >
                          {renderPaymentIcon(mode)}
                          <span>{mode}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="font-medium text-[#35272D] dark:text-[#C2AEB5]">Invoice status</span>
                <div className="inline-flex gap-1">
                  {(['Paid', 'Pending', 'Partial'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPosInvoiceStatus(st)}
                      className={`px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] font-medium border transition-colors ${
                        posInvoiceStatus === st
                          ? 'bg-[#672039] text-white border-[#672039] dark:bg-[#D49AA8] dark:text-[#211B1E] dark:border-[#D49AA8]'
                          : 'bg-[#F5E9E7] dark:bg-[#382B32] border-[#EADFDA] dark:border-[#493740] text-[#786A70]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-xs font-semibold bg-[#852C49] hover:bg-[#4B2635] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] transition-colors shadow-xs"
            >
              <CreditCard className="h-4 w-4" />
              <span>
                {posInvoiceStatus === 'Paid'
                  ? 'Save & mark paid'
                  : `Save as ${posInvoiceStatus.toLowerCase()}`}
              </span>
            </button>
          </div>
        </form>
      )}
      </div>

      {/* Bill Receipt & Refund Drawer */}
      {selectedBill && (() => {
        const invDetails = resolveBillDetails(selectedBill);
        return (
          <div className="fixed inset-0 z-50 flex justify-end bg-[#211B1E]/55 print:static print:inset-auto print:block print:bg-transparent">
            <div className="w-[96vw] sm:w-full max-w-2xl bg-white dark:bg-[#2D2429] h-full border-l border-[#EADFDA] dark:border-[#493740] flex flex-col shadow-2xl print:max-w-none print:h-auto print:border-none print:shadow-none print:bg-white">
              <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#EADFDA] dark:border-[#493740] flex items-center justify-between gap-2 print:hidden">
                <div className="min-w-0">
                  <div className="text-xs font-mono-tabular font-semibold text-[#852C49] dark:text-[#D49AA8]">
                    {selectedBill.billNo}
                  </div>
                  <h2 className="text-lg font-display font-semibold truncate">
                    Tax Invoice · {selectedBill.clientName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBill(null)}
                  className="p-2 rounded-lg text-[#786A70] hover:bg-[#F5E9E7] dark:hover:bg-[#382B32] shrink-0"
                  aria-label="Close invoice drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 p-4 sm:p-6 overflow-y-auto text-xs print:overflow-visible print:p-0">
                <div
                  id="printable-invoice"
                  className="rounded-xl border border-[#EADFDA] dark:border-[#493740] bg-white dark:bg-[#2D2429] p-4 sm:p-6 space-y-5 print:border-none print:p-0 print:bg-white print:text-[#35272D]"
                >
                  {/* Salon & Tax Invoice Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-[#672039] dark:border-[#D49AA8]">
                    <div className="space-y-1">
                      <div className="text-lg font-display font-bold text-[#672039] dark:text-[#D49AA8]">
                        {salonSetup.businessName}
                      </div>
                      <p className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] max-w-xs leading-relaxed">
                        {salonSetup.invoiceAddress}
                      </p>
                      {invDetails.gstin && (
                        <div className="text-[11px] font-mono-tabular font-medium text-[#35272D] dark:text-[#F4EDEF]">
                          GSTIN: {invDetails.gstin}
                        </div>
                      )}
                    </div>

                    <div className="sm:text-right space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-[#786A70] dark:text-[#C2AEB5]">
                        Tax Invoice
                      </div>
                      <div className="text-sm font-mono-tabular font-bold text-[#35272D] dark:text-[#F4EDEF]">
                        {selectedBill.billNo}
                      </div>
                      <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] tabular-nums">
                        Date: <strong className="text-[#35272D] dark:text-[#F4EDEF]">{selectedBill.dateLabel}</strong>
                      </div>
                      <div className="flex sm:justify-end items-center gap-2 pt-0.5">
                        <span className="text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                          {selectedBill.paidBy}
                        </span>
                        <BillStatusBadge status={selectedBill.status} />
                      </div>
                    </div>
                  </div>

                  {/* Invoice Details & Customer Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740] p-3.5">
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#852C49] dark:text-[#D49AA8]">
                        Customer Details
                      </div>
                      <div className="text-sm font-semibold text-[#35272D] dark:text-[#F4EDEF]">
                        {selectedBill.clientName}
                      </div>
                      <div className="font-mono-tabular text-[#35272D] dark:text-[#F4EDEF]">
                        Contact: {selectedBill.mobile}
                      </div>
                      {invDetails.matchedClient && (
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                          {invDetails.matchedClient.gender && (
                            <span>Gender: {invDetails.matchedClient.gender}</span>
                          )}
                          {invDetails.matchedClient.birthday &&
                            invDetails.matchedClient.birthday !== '—' && (
                              <span>Birthday: {invDetails.matchedClient.birthday}</span>
                            )}
                          {invDetails.matchedClient.whatsapp && (
                            <span>WhatsApp: {invDetails.matchedClient.whatsapp}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 sm:text-right">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#852C49] dark:text-[#D49AA8]">
                        Invoice Details
                      </div>
                      <div className="font-mono-tabular text-[#35272D] dark:text-[#F4EDEF]">
                        Invoice No.: <strong>{selectedBill.billNo}</strong>
                      </div>
                      <div className="text-[#35272D] dark:text-[#F4EDEF] tabular-nums">
                        Invoice Date: <strong>{selectedBill.dateLabel}</strong>
                      </div>
                      <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] tabular-nums">
                        Issued: {selectedBill.createdAt}
                      </div>
                    </div>
                  </div>

                  {/* Services Section */}
                  {invDetails.serviceItems.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#852C49] dark:text-[#D49AA8]">
                        Services ({invDetails.serviceItems.length})
                      </h3>
                      <div className="rounded-lg border border-[#EADFDA] dark:border-[#493740] overflow-hidden">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#F8F0ED] dark:bg-[#382B32] border-b border-[#EADFDA] dark:border-[#493740] text-[10px] uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]">
                              <th className="py-2 px-3">Service Name</th>
                              <th className="py-2 px-3 text-right">Qty / Duration</th>
                              <th className="py-2 px-3 text-right">Rate</th>
                              <th className="py-2 px-3 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EADFDA] dark:divide-[#493740]">
                            {invDetails.serviceItems.map((it) => (
                              <tr key={it.id}>
                                <td className="py-2.5 px-3">
                                  <div className="font-medium text-[#35272D] dark:text-[#F4EDEF]">
                                    {it.name}
                                  </div>
                                  <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                                    Stylist: {it.staffName}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono-tabular whitespace-nowrap text-[#786A70] dark:text-[#C2AEB5]">
                                  {it.qty}
                                  {it.durationMin ? ` × ${it.durationMin} min` : ''}
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono-tabular whitespace-nowrap">
                                  {formatInr(it.unitPrice)}
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono-tabular font-semibold whitespace-nowrap text-[#35272D] dark:text-[#F4EDEF]">
                                  {formatInr(it.lineTotal)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Products Section */}
                  {invDetails.productItems.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#852C49] dark:text-[#D49AA8]">
                        Products ({invDetails.productItems.length})
                      </h3>
                      <div className="rounded-lg border border-[#EADFDA] dark:border-[#493740] overflow-hidden">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#F8F0ED] dark:bg-[#382B32] border-b border-[#EADFDA] dark:border-[#493740] text-[10px] uppercase tracking-wider text-[#786A70] dark:text-[#C2AEB5]">
                              <th className="py-2 px-3">Product Name</th>
                              <th className="py-2 px-3 text-right">Quantity</th>
                              <th className="py-2 px-3 text-right">Unit Price</th>
                              <th className="py-2 px-3 text-right">Total Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EADFDA] dark:divide-[#493740]">
                            {invDetails.productItems.map((it) => (
                              <tr key={it.id}>
                                <td className="py-2.5 px-3">
                                  <div className="font-medium text-[#35272D] dark:text-[#F4EDEF]">
                                    {it.name}
                                  </div>
                                  <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                                    {it.brand} · Sold by {it.staffName}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono-tabular whitespace-nowrap text-[#786A70] dark:text-[#C2AEB5]">
                                  {it.qty} {it.unit}
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono-tabular whitespace-nowrap">
                                  {formatInr(it.unitPrice)}
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono-tabular font-semibold whitespace-nowrap text-[#35272D] dark:text-[#F4EDEF]">
                                  {formatInr(it.lineTotal)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Subtotal, Discount, GST & Final Total */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
                    <div className="text-[11px] text-[#786A70] dark:text-[#C2AEB5] space-y-1">
                      <div>Payment Mode: <strong className="text-[#35272D] dark:text-[#F4EDEF]">{selectedBill.paidBy}</strong></div>
                      <div>Created: {selectedBill.createdAt} · by {selectedBill.createdBy}</div>
                      <div>Updated: {selectedBill.updatedAt} · by {selectedBill.updatedBy}</div>
                    </div>

                    <div className="w-full sm:w-80 rounded-lg bg-[#F8F0ED] dark:bg-[#382B32] border border-[#EADFDA] dark:border-[#493740] p-3.5 space-y-2">
                      {invDetails.serviceItems.length > 0 && invDetails.productItems.length > 0 && (
                        <>
                          <div className="flex justify-between text-[#786A70] dark:text-[#C2AEB5]">
                            <span>Services Subtotal</span>
                            <span className="font-mono-tabular">{formatInr(invDetails.servicesSubtotal)}</span>
                          </div>
                          <div className="flex justify-between text-[#786A70] dark:text-[#C2AEB5]">
                            <span>Products Subtotal</span>
                            <span className="font-mono-tabular">{formatInr(invDetails.productsSubtotal)}</span>
                          </div>
                        </>
                      )}

                      <div className="flex justify-between">
                        <span className="text-[#786A70] dark:text-[#C2AEB5]">Subtotal</span>
                        <span className="font-mono-tabular font-medium text-[#35272D] dark:text-[#F4EDEF]">
                          {formatInr(invDetails.subtotal)}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-[#786A70] dark:text-[#C2AEB5]">
                          Discount ({invDetails.discountPct}%)
                        </span>
                        <span
                          className={`font-mono-tabular ${
                            invDetails.discountAmount > 0
                              ? 'font-medium text-[#53765F] dark:text-[#91C49D]'
                              : 'text-[#786A70] dark:text-[#C2AEB5]'
                          }`}
                        >
                          {invDetails.discountAmount > 0 ? '-' : ''}
                          {formatInr(invDetails.discountAmount)}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-[#786A70] dark:text-[#C2AEB5]">Taxable Value</span>
                        <span className="font-mono-tabular">{formatInr(invDetails.taxableValue)}</span>
                      </div>

                      {invDetails.isGstApplied ? (
                        <>
                          <div className="flex justify-between text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                            <span>CGST (9%)</span>
                            <span className="font-mono-tabular">{formatInr(invDetails.cgstAmount)}</span>
                          </div>
                          <div className="flex justify-between text-[11px] text-[#786A70] dark:text-[#C2AEB5]">
                            <span>SGST (9%)</span>
                            <span className="font-mono-tabular">{formatInr(invDetails.sgstAmount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#786A70] dark:text-[#C2AEB5]">
                              GST ({invDetails.gstPct}%)
                            </span>
                            <span className="font-mono-tabular font-medium text-[#35272D] dark:text-[#F4EDEF]">
                              {formatInr(invDetails.gstAmount)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between">
                          <span className="text-[#786A70] dark:text-[#C2AEB5]">GST (0% Exempt)</span>
                          <span className="font-mono-tabular">₹0.00</span>
                        </div>
                      )}

                      <div className="pt-2 border-t-2 border-[#672039] dark:border-[#D49AA8] flex justify-between items-baseline text-sm font-bold text-[#672039] dark:text-[#D49AA8]">
                        <span>Final Amount</span>
                        <span className="font-mono-tabular text-base">
                          {formatInr(selectedBill.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-[#EADFDA] dark:border-[#493740] bg-[#F8F0ED] dark:bg-[#382B32] flex flex-wrap items-center justify-between gap-2 print:hidden">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#EADFDA] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(selectedBill)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-[#EADFDA] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Invoice</span>
                  </button>
                </div>
                {selectedBill.status !== 'Refunded' && (
                  <button
                    type="button"
                    onClick={() => {
                      onRefundBill(selectedBill.id);
                      setSelectedBill({ ...selectedBill, status: 'Refunded' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#A64F59] hover:bg-[#8D4049] text-white dark:bg-[#E59AA2] dark:hover:bg-[#D5858E] dark:text-[#211B1E]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Issue refund</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
