import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Columns3,
  FlaskConical,
  Info,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  InventoryItem,
  SalonSetupConfig,
  StaffMember,
  StockHistoryEntry,
} from '../types';

interface InventoryPageProps {
  inventory: InventoryItem[];
  stockHistory: StockHistoryEntry[];
  staff: StaffMember[];
  salonSetup: SalonSetupConfig;
  onAddProduct: (
    prod: Omit<InventoryItem, 'id' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>
  ) => void;
  onAdjustStock: (
    productId: string,
    delta: number,
    type: StockHistoryEntry['type'],
    note: string
  ) => void;
  initialSearch?: { query: string; ts: number } | null;
}

type InventoryTab = 'Stock' | 'Stock history' | 'Products used';

function getItemSku(item: InventoryItem): string {
  const numMatch = item.id.match(/\d+/);
  const seq = numMatch ? numMatch[0].padStart(3, '0') : '001';
  const catCode = item.category.slice(0, 3).toUpperCase();
  return `${catCode}-${seq}`;
}

export function InventoryPage({
  inventory,
  stockHistory,
  staff,
  salonSetup,
  onAddProduct,
  onAdjustStock,
  initialSearch,
}: InventoryPageProps) {
  const [activeTab, setActiveTab] = useState<InventoryTab>('Stock');
  const [productFilter, setProductFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockStateFilter, setStockStateFilter] = useState<'all' | 'low' | 'out'>('all');
  const [showAuditCols, setShowAuditCols] = useState(false);

  useEffect(() => {
    if (initialSearch?.query) {
      setActiveTab('Stock');
      setProductFilter(initialSearch.query);
      setBrandFilter('');
      setCategoryFilter('All');
      setStockStateFilter('all');
    }
  }, [initialSearch]);

  const [actionModal, setActionModal] = useState<
    null | 'record-used' | 'adjust' | 'stock-in' | 'add-product'
  >(null);

  // Stock Action Form
  const [targetProductId, setTargetProductId] = useState(inventory[0]?.id || '');
  const [qtyInput, setQtyInput] = useState('1');
  const [staffActor, setStaffActor] = useState(staff[0]?.name || '');
  const [noteInput, setNoteInput] = useState('');

  // Add Product Form
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategory, setNewCategory] = useState(salonSetup.productCategories[0] || 'Parlour');
  const [newStock, setNewStock] = useState('10');
  const [newUnit, setNewUnit] = useState(salonSetup.units[2] || salonSetup.units[0] || 'piece');
  const [newAlertAt, setNewAlertAt] = useState('3');
  const [newSellingPrice, setNewSellingPrice] = useState('');

  const lowStockCount = useMemo(
    () => inventory.filter((i) => i.inStock <= i.alertAt).length,
    [inventory]
  );

  const outOfStockCount = useMemo(
    () => inventory.filter((i) => i.inStock <= 0).length,
    [inventory]
  );

  const filteredStock = useMemo(() => {
    return inventory.filter((item) => {
      if (stockStateFilter === 'low' && item.inStock > item.alertAt) return false;
      if (stockStateFilter === 'out' && item.inStock > 0) return false;
      if (productFilter.trim()) {
        const q = productFilter.trim().toLowerCase();
        const sku = getItemSku(item).toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          sku.includes(q);
        if (!match) return false;
      }
      if (
        brandFilter.trim() &&
        !item.brand.toLowerCase().includes(brandFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [inventory, stockStateFilter, productFilter, brandFilter, categoryFilter]);

  const productsUsedHistory = useMemo(
    () => stockHistory.filter((h) => h.type === 'Products used'),
    [stockHistory]
  );

  const handleStockMutation = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(qtyInput);
    if (!targetProductId || Number.isNaN(qty) || qty === 0) return;

    if (actionModal === 'record-used') {
      onAdjustStock(
        targetProductId,
        -Math.abs(qty),
        'Products used',
        `${staffActor}${noteInput ? ` · ${noteInput}` : ''}`
      );
    } else if (actionModal === 'stock-in') {
      onAdjustStock(
        targetProductId,
        Math.abs(qty),
        'Stock in',
        noteInput || 'Supplier restock'
      );
    } else if (actionModal === 'adjust') {
      onAdjustStock(
        targetProductId,
        qty,
        'Adjust',
        noteInput || 'Manual stock count adjustment'
      );
    }
    setActionModal(null);
    setNoteInput('');
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newBrand.trim()) return;
    onAddProduct({
      name: newName.trim(),
      brand: newBrand.trim(),
      category: newCategory,
      inStock: Math.max(0, Number(newStock) || 0),
      unit: newUnit,
      alertAt: Math.max(0, Number(newAlertAt) || 0),
      sellingPrice: newSellingPrice.trim() ? Number(newSellingPrice) : null,
    });
    setActionModal(null);
    setNewName('');
    setNewBrand('');
    setNewSellingPrice('');
  };

  return (
    <div className="space-y-6">
      {/* Header + 4 Action Buttons */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
              Inventory
            </h1>
            <span
              title="Tracks both retail products sold at Billing and parlour back-bar stock used during services."
              className="text-stone-400 cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`mt-1 text-sm ${
              lowStockCount > 0
                ? 'font-medium text-amber-700 dark:text-[#FDBA74]'
                : 'text-stone-500 dark:text-[#A19B95]'
            }`}
          >
            {lowStockCount} {lowStockCount === 1 ? 'product is' : 'products are'} at or below the
            alert level.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTargetProductId(inventory[5]?.id || inventory[0]?.id || '');
              setQtyInput('1');
              setStaffActor(staff[0]?.name || '');
              setNoteInput('');
              setActionModal('record-used');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7] hover:bg-stone-50 dark:hover:bg-[#23201E] whitespace-nowrap"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Record products used</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetProductId(inventory[0]?.id || '');
              setQtyInput('1');
              setNoteInput('');
              setActionModal('adjust');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7] hover:bg-stone-50 dark:hover:bg-[#23201E] whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Adjust</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetProductId(inventory[8]?.id || inventory[0]?.id || '');
              setQtyInput('6');
              setNoteInput('');
              setActionModal('stock-in');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7] hover:bg-stone-50 dark:hover:bg-[#23201E] whitespace-nowrap"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            <span>Stock in</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setNewCategory(salonSetup.productCategories[0] || 'Parlour');
              setNewUnit(salonSetup.units[2] || salonSetup.units[0] || 'piece');
              setActionModal('add-product');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white whitespace-nowrap shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add product</span>
          </button>
        </div>
      </div>

      {/* Top Summary Strip */}
      <section aria-label="Inventory summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => {
            setActiveTab('Stock');
            setStockStateFilter('all');
          }}
          className={`text-left rounded-xl bg-white dark:bg-[#171514] border p-4 sm:p-6 flex items-center justify-between gap-4 transition-colors ${
            stockStateFilter === 'all'
              ? 'border-stone-300 dark:border-[#3D3733]'
              : 'border-stone-200 dark:border-[#292524] hover:border-stone-300'
          }`}
        >
          <div>
            <div className="text-xs font-medium text-stone-500 dark:text-[#A19B95]">
              Total Products
            </div>
            <div className="mt-2 text-[26px] leading-none font-display font-semibold tabular-nums text-stone-900 dark:text-[#F5F5F4]">
              {inventory.length}
            </div>
            <div className="mt-2 text-xs text-stone-500 dark:text-[#8E8780]">
              Retail &amp; back-bar SKUs
            </div>
          </div>
          <span className="h-9 w-9 rounded-lg bg-stone-100 dark:bg-[#23201E] border border-stone-200/80 dark:border-[#322E2B] flex items-center justify-center text-[#6B1D2F] dark:text-[#D9B679] shrink-0">
            <Package className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('Stock');
            setStockStateFilter((prev) => (prev === 'low' ? 'all' : 'low'));
          }}
          className={`text-left rounded-xl bg-white dark:bg-[#171514] border p-4 sm:p-6 flex items-center justify-between gap-4 transition-colors ${
            stockStateFilter === 'low'
              ? 'border-amber-400 dark:border-amber-700'
              : lowStockCount > 0
                ? 'border-amber-200 dark:border-amber-900/60 hover:border-amber-300'
                : 'border-stone-200 dark:border-[#292524]'
          }`}
        >
          <div>
            <div className="text-xs font-medium text-amber-800 dark:text-[#F6C478]">
              Low-Stock Items
            </div>
            <div className="mt-2 text-[26px] leading-none font-display font-semibold tabular-nums text-amber-700 dark:text-[#FDBA74]">
              {lowStockCount}
            </div>
            <div className="mt-2 text-xs text-amber-700/80 dark:text-[#F6C478]/80">
              {stockStateFilter === 'low' ? 'Filtering low stock · Click to reset' : 'At or below alert level'}
            </div>
          </div>
          <span className="h-9 w-9 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-900 flex items-center justify-center text-amber-700 dark:text-[#FDBA74] shrink-0">
            <AlertTriangle className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('Stock');
            setStockStateFilter((prev) => (prev === 'out' ? 'all' : 'out'));
          }}
          className={`text-left rounded-xl bg-white dark:bg-[#171514] border p-4 sm:p-6 flex items-center justify-between gap-4 transition-colors ${
            stockStateFilter === 'out'
              ? 'border-red-400 dark:border-red-700'
              : outOfStockCount > 0
                ? 'border-red-200 dark:border-red-900/60 hover:border-red-300'
                : 'border-stone-200 dark:border-[#292524]'
          }`}
        >
          <div>
            <div className="text-xs font-medium text-red-700 dark:text-[#FCA5A5]">
              Out of Stock
            </div>
            <div className="mt-2 text-[26px] leading-none font-display font-semibold tabular-nums text-red-700 dark:text-[#FCA5A5]">
              {outOfStockCount}
            </div>
            <div className="mt-2 text-xs text-stone-500 dark:text-[#8E8780]">
              {outOfStockCount === 0 ? 'Zero stockouts right now' : 'Needs immediate restock'}
            </div>
          </div>
          <span
            className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${
              outOfStockCount > 0
                ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-900 dark:text-[#FCA5A5]'
                : 'bg-stone-100 border-stone-200/80 text-stone-500 dark:bg-[#23201E] dark:border-[#322E2B] dark:text-[#A19B95]'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
          </span>
        </button>
      </section>

      {/* Sub-Tabs, Search & Category Filters */}
      <div className="portal-card rounded-xl bg-white dark:bg-[#171514] border border-[#EAE6DF] dark:border-[#292524] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-[#221F1D] border border-stone-200/80 dark:border-[#322E2B] self-start overflow-x-auto max-w-full">
          {(['Stock', 'Stock history', 'Products used'] as InventoryTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                  : 'text-stone-600 dark:text-[#B8B1AA] hover:text-stone-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'Stock' && (
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                placeholder="Search product, SKU, brand..."
                aria-label="Filter by product"
                className="w-full pl-8 pr-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
              />
            </div>

            <input
              type="text"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              placeholder="Brand..."
              aria-label="Filter by brand"
              className="w-full sm:w-32 px-2.5 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by product category"
              className="w-full sm:w-auto px-2.5 py-1.5 min-h-[40px] sm:min-h-0 text-xs rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            >
              <option value="All">All categories</option>
              {salonSetup.productCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setStockStateFilter((v) => (v === 'low' ? 'all' : 'low'))}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                stockStateFilter === 'low'
                  ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-[#2D1F12] dark:border-[#4F351D] dark:text-[#FDBA74]'
                  : 'bg-white dark:bg-[#171514] border-stone-200 dark:border-[#342F2D] text-stone-600 dark:text-[#B8B1AA]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Low stock only ({lowStockCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAuditCols((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514] text-stone-600 dark:text-[#B8B1AA] whitespace-nowrap"
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>{showAuditCols ? 'Compact columns' : 'Show audit columns'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Tab Views */}
      {activeTab === 'Stock' && (
        <div className="portal-card rounded-xl bg-white dark:bg-[#171514] border border-[#EAE6DF] dark:border-[#292524] overflow-hidden">
          {filteredStock.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                No inventory items match the selected filters
              </p>
              <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                Reset filters or add a new retail or back-bar product.
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setProductFilter('');
                    setBrandFilter('');
                    setCategoryFilter('All');
                    setStockStateFilter('all');
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#EAE6DF] dark:border-[#342F2D] bg-white dark:bg-[#1D1B1A]"
                >
                  Reset filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewCategory(salonSetup.productCategories[0] || 'Parlour');
                    setNewUnit(salonSetup.units[2] || salonSetup.units[0] || 'piece');
                    setActionModal('add-product');
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
                >
                  + Add product
                </button>
              </div>
            </div>
          ) : (
            <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F8F7F4] dark:bg-[#1D1B1A] border-b border-[#EAE6DF] dark:border-[#2B2725] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-[#A19B95]">
                    <th className="py-3 px-4 sm:px-6 whitespace-nowrap">Product &amp; Stock Level</th>
                    <th className="py-3 px-4 whitespace-nowrap">SKU / Brand</th>
                    <th className="py-3 px-4 whitespace-nowrap">Category</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Unit Price</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Current Stock</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    {showAuditCols && (
                      <>
                        <th className="py-3 px-4 whitespace-nowrap">Created at</th>
                        <th className="py-3 px-4 whitespace-nowrap">Created by</th>
                        <th className="py-3 px-4 whitespace-nowrap">Updated at</th>
                        <th className="py-3 px-4 whitespace-nowrap">Updated by</th>
                      </>
                    )}
                    <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-[#262321]">
                  {filteredStock.map((item) => {
                    const isOut = item.inStock <= 0;
                    const isLow = item.inStock > 0 && item.inStock <= item.alertAt;
                    const sku = getItemSku(item);
                    const targetMax = Math.max(item.alertAt * 2.5, item.inStock, 1);
                    const levelPct = isOut
                      ? 0
                      : Math.min(100, Math.max(8, Math.round((item.inStock / targetMax) * 100)));

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A] transition-colors"
                      >
                        <td className="py-3.5 px-4 sm:px-6 min-w-[230px]">
                          <div className="font-medium text-stone-900 dark:text-[#F5F5F4]">
                            {item.name}
                          </div>
                          {/* Visual stock-level indicator */}
                          <div className="mt-1.5 flex items-center gap-2">
                            <div className="w-28 h-1.5 rounded-full bg-stone-200 dark:bg-[#2B2725] overflow-hidden">
                              <div
                                style={{ width: `${levelPct}%` }}
                                className={`h-full rounded-full transition-all ${
                                  isOut
                                    ? 'bg-red-600'
                                    : isLow
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-600 dark:bg-emerald-500'
                                }`}
                              />
                            </div>
                            <span className="text-[11px] font-mono-tabular text-stone-400">
                              Alert ≤ {item.alertAt} {item.unit}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-mono-tabular text-[11px] font-medium text-stone-500 dark:text-[#8E8780]">
                            {sku}
                          </div>
                          <div className="text-xs text-stone-700 dark:text-[#D5CEC7]">
                            {item.brand}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-stone-100 dark:bg-[#23201E] border border-stone-200/80 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7]">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular text-xs">
                          {item.sellingPrice !== null ? (
                            <span className="font-semibold text-stone-900 dark:text-[#F5F5F4]">
                              ₹{item.sellingPrice.toLocaleString('en-IN')}
                            </span>
                          ) : (
                            <span className="text-stone-400">Not sold</span>
                          )}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right whitespace-nowrap font-mono-tabular text-xs font-semibold ${
                            isOut
                              ? 'text-red-700 dark:text-[#FCA5A5]'
                              : isLow
                                ? 'text-amber-700 dark:text-[#FDBA74]'
                                : 'text-stone-900 dark:text-[#F5F5F4]'
                          }`}
                        >
                          {item.inStock.toLocaleString('en-IN')} {item.unit}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border bg-red-50 text-red-700 border-red-200/80 dark:bg-[#2D1517] dark:text-[#FCA5A5] dark:border-[#522427]">
                              <span className="h-1.5 w-1.5 rounded-full bg-red-600 dark:bg-[#FCA5A5]" />
                              <span>Out of Stock</span>
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-[#2E2212] dark:text-[#F6C478] dark:border-[#523B1B]">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-[#F6C478]" />
                              <span>Low Stock</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-[#6EE7B7]" />
                              <span>In Stock</span>
                            </span>
                          )}
                        </td>
                        {showAuditCols && (
                          <>
                            <td className="py-3.5 px-4 font-mono-tabular text-xs text-stone-500 whitespace-nowrap">
                              {item.createdAt}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-stone-500 whitespace-nowrap">{item.createdBy}</td>
                            <td className="py-3.5 px-4 font-mono-tabular text-xs text-stone-500 whitespace-nowrap">
                              {item.updatedAt}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-stone-500 whitespace-nowrap">{item.updatedBy}</td>
                          </>
                        )}
                        <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setTargetProductId(item.id);
                              setQtyInput('1');
                              setActionModal('stock-in');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#1D1B1A] text-stone-700 dark:text-[#D5CEC7] hover:border-[#6B1D2F] hover:text-[#6B1D2F] dark:hover:border-[#D9B679] dark:hover:text-[#D9B679] transition-colors whitespace-nowrap"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Restock / Adjust</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="px-4 sm:px-6 py-3 border-t border-stone-200 dark:border-[#262321] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-xs text-stone-500 dark:text-[#A19B95] tabular-nums">
            Showing {filteredStock.length === 0 ? 0 : 1}–{filteredStock.length} of {filteredStock.length}
          </div>
        </div>
      )}

      {(activeTab === 'Stock history' || activeTab === 'Products used') && (() => {
        const entries = activeTab === 'Stock history' ? stockHistory : productsUsedHistory;
        return (
          <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
            {entries.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                  {activeTab === 'Products used'
                    ? 'No back-bar product usage recorded yet'
                    : 'No stock movements logged yet'}
                </p>
                <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                  {activeTab === 'Products used'
                    ? 'Log back-bar product consumption by stylists to keep inventory levels accurate.'
                    : 'Stock-in deliveries, retail POS sales, and manual adjustments appear here.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTargetProductId(inventory[0]?.id || '');
                    setQtyInput('1');
                    setNoteInput('');
                    setActionModal(activeTab === 'Products used' ? 'record-used' : 'stock-in');
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
                >
                  {activeTab === 'Products used' ? 'Record products used' : 'Stock in'}
                </button>
              </div>
            ) : (
              <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F6] dark:bg-[#1D1B1A] border-b border-stone-200 dark:border-[#2B2725] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-[#A19B95]">
                      <th className="py-3 px-4 sm:px-6 whitespace-nowrap">Product</th>
                      <th className="py-3 px-4 whitespace-nowrap">Movement</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Quantity</th>
                      <th className="py-3 px-4 whitespace-nowrap">Staff / Note</th>
                      <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Recorded at</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-[#262321]">
                    {entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]">
                        <td className="py-3.5 px-4 sm:px-6 font-medium text-stone-900 dark:text-[#F5F5F4] whitespace-nowrap">
                          {entry.productName}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-stone-600 dark:text-[#D5CEC7] whitespace-nowrap">
                          {entry.type}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono-tabular text-xs font-semibold whitespace-nowrap ${
                            entry.delta > 0
                              ? 'text-emerald-700 dark:text-[#6EE7B7]'
                              : 'text-amber-700 dark:text-[#FDBA74]'
                          }`}
                        >
                          {entry.delta > 0 ? `+${entry.delta}` : entry.delta} {entry.unit}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-stone-600 dark:text-[#A19B95]">
                          {entry.staffOrNote}
                        </td>
                        <td className="py-3.5 px-4 sm:px-6 text-right font-mono-tabular text-xs text-stone-500 whitespace-nowrap">
                          {entry.createdAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {/* Stock Action Modals (Record products used / Adjust / Stock in) */}
      {(actionModal === 'record-used' || actionModal === 'adjust' || actionModal === 'stock-in') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleStockMutation}
            className="w-[95vw] sm:w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold">
                {actionModal === 'record-used'
                  ? 'Record products used'
                  : actionModal === 'stock-in'
                    ? 'Stock in (Receive inventory)'
                    : 'Adjust stock count'}
              </h2>
              <button type="button" onClick={() => setActionModal(null)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>

            {actionModal !== 'record-used' && (
              <div className="inline-flex p-1 rounded-lg bg-stone-100 dark:bg-[#221F1D] border border-stone-200 dark:border-[#322E2B] text-xs">
                <button
                  type="button"
                  onClick={() => setActionModal('stock-in')}
                  className={`px-3 py-1 rounded-md font-medium ${
                    actionModal === 'stock-in'
                      ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                      : 'text-stone-500'
                  }`}
                >
                  Restock (+ In)
                </button>
                <button
                  type="button"
                  onClick={() => setActionModal('adjust')}
                  className={`px-3 py-1 rounded-md font-medium ${
                    actionModal === 'adjust'
                      ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                      : 'text-stone-500'
                  }`}
                >
                  Manual Adjust (+/-)
                </button>
              </div>
            )}

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Product
                </label>
                <select
                  value={targetProductId}
                  onChange={(e) => setTargetProductId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                >
                  {inventory.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.inStock} {i.unit})
                    </option>
                  ))}
                </select>
              </div>

              {actionModal === 'record-used' && (
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Used by staff
                  </label>
                  <select
                    value={staffActor}
                    onChange={(e) => setStaffActor(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  >
                    {staff.map((st) => (
                      <option key={st.id} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  {actionModal === 'adjust' ? 'Delta (+/- quantity)' : 'Quantity'}
                </label>
                <input
                  type="number"
                  required
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Note
                </label>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Service, supplier invoice, or count note"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 text-xs rounded-lg border border-stone-200 dark:border-[#342F2D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[42px] sm:min-h-0 text-xs font-medium rounded-lg bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                Save movement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Product Modal */}
      {actionModal === 'add-product' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleAddProductSubmit}
            className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold">Add product</h2>
              <button type="button" onClick={() => setActionModal(null)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Product name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  >
                    {salonSetup.productCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Unit
                  </label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                  >
                    {salonSetup.units.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Selling price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Not sold"
                    value={newSellingPrice}
                    onChange={(e) => setNewSellingPrice(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Initial stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                    Alert at level
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newAlertAt}
                    onChange={(e) => setNewAlertAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 text-xs rounded-lg border border-stone-200 dark:border-[#342F2D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[42px] sm:min-h-0 text-xs font-medium rounded-lg bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                Save product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
