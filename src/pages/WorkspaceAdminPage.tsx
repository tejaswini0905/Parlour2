import { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  RouteId,
  SalonSetupConfig,
  StaffMember,
  WebsiteConfig,
} from '../types';
import { formatBillNumber } from '../utils/invoiceFormat';

/* ------------------------- SCREEN 13: PROFILE ------------------------- */
export function ProfilePage({
  profileName,
  profileEmail,
  onUpdateName,
}: {
  profileName: string;
  profileEmail: string;
  onUpdateName: (name: string) => void;
}) {
  const [nameInput, setNameInput] = useState(profileName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNameInput(profileName);
  }, [profileName]);

  const initials = (nameInput.trim() || profileName || 'P')[0].toUpperCase();

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdateName(nameInput.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
          Profile
        </h1>
        <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
          Manage your account details
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E8DCD8] dark:border-[#493740]">
          <div className="flex items-center gap-4 sm:gap-5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profileName}
                className="h-16 w-16 rounded-full object-cover border border-[#E8DCD8] dark:border-[#493740]"
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] flex items-center justify-center font-display text-xl font-semibold text-[#9A5C6B] dark:text-[#D49AA8]">
                {initials}
              </div>
            )}
            <div>
              <h2 className="text-lg font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
                {profileName}
              </h2>
              <p className="text-sm text-[#806E70] dark:text-[#C2AEB5]">{profileEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] hover:bg-[#E8D1D1]/70 dark:hover:bg-[#49323C] transition-colors">
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Change</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="sr-only"
              />
            </label>
            {avatarUrl && (
              <button
                type="button"
                onClick={() => setAvatarUrl(null)}
                className="px-2.5 py-1.5 rounded-lg text-xs text-[#806E70] hover:text-[#A64F59]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-2 pb-6 border-b border-[#E8DCD8] dark:border-[#493740]">
          <label
            htmlFor="profile-name-input"
            className="block text-xs font-semibold text-[#806E70] dark:text-[#C2AEB5]"
          >
            Name
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <input
              id="profile-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
            />
            <button
              type="submit"
              disabled={nameInput.trim() === profileName || !nameInput.trim()}
              className="w-full sm:w-auto min-h-[40px] sm:min-h-0 px-4 py-2 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] disabled:opacity-45 transition-opacity"
            >
              {savedNotice ? 'Saved' : 'Save'}
            </button>
          </div>
        </form>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#806E70] dark:text-[#C2AEB5]">
              Email
            </dt>
            <dd className="mt-1 font-medium text-[#403536] dark:text-[#F4EDEF]">{profileEmail}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#806E70] dark:text-[#C2AEB5]">
              Role
            </dt>
            <dd className="mt-1 font-medium text-[#403536] dark:text-[#F4EDEF]">Administrator</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#806E70] dark:text-[#C2AEB5]">
              Status
            </dt>
            <dd className="mt-1 font-medium text-[#527B60] dark:text-[#91C49D]">Active</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#806E70] dark:text-[#C2AEB5]">
              Joined
            </dt>
            <dd className="mt-1 text-[#806E70] dark:text-[#C2AEB5]">21 hours ago</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/* ------------------------- SCREEN 14: SALON SETUP ------------------------- */
function TagManagerCard({
  title,
  description,
  items,
  placeholder,
  addLabel,
  onAdd,
  onRemove,
}: {
  title: string;
  description: string;
  items: string[];
  placeholder: string;
  addLabel: string;
  onAdd: (val: string) => void;
  onRemove: (val: string) => void;
}) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAdd(draft.trim());
    setDraft('');
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 space-y-3.5">
      <div>
        <h3 className="text-sm font-display font-semibold text-[#403536] dark:text-[#F4EDEF]">
          {title}
        </h3>
        <p className="text-xs text-[#806E70] dark:text-[#C2AEB5] mt-0.5">{description}</p>
      </div>

      <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] text-[#403536] dark:text-[#F4EDEF]"
          >
            <span>{item}</span>
            <button
              type="button"
              onClick={() => onRemove(item)}
              aria-label={`Remove ${item}`}
              className="text-[#806E70] hover:text-[#A64F59]"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 px-3 py-2 sm:py-1.5 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
        />
        <button
          type="submit"
          className="min-h-[40px] sm:min-h-0 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] hover:bg-[#F4E9E7] dark:hover:bg-[#382B32] shrink-0"
        >
          {addLabel}
        </button>
      </form>
    </div>
  );
}

export function SalonSetupPage({
  config,
  onUpdateConfig,
}: {
  config: SalonSetupConfig;
  onUpdateConfig: (patch: Partial<SalonSetupConfig>, auditLabel: string) => void;
}) {
  const [bizName, setBizName] = useState(config.businessName);
  const [chargeGst, setChargeGst] = useState(config.chargeGst);
  const [gstin, setGstin] = useState(config.gstin);
  const [invAddr, setInvAddr] = useState(config.invoiceAddress);
  const [billFmt, setBillFmt] = useState(config.billNumberFormat);
  const [maxDisc, setMaxDisc] = useState(String(config.maxStaffDiscountPct));

  const [slotStep, setSlotStep] = useState<15 | 30>(config.slotStepMin);
  const [bookDays, setBookDays] = useState(String(config.bookUpToDays));
  const [minNotice, setMinNotice] = useState(String(config.minNoticeMin));
  const [holdReq, setHoldReq] = useState(String(config.holdWebsiteRequestsMin));
  const [onlineBook, setOnlineBook] = useState(config.onlineBookingEnabled);
  const [savedToast, setSavedToast] = useState('');

  useEffect(() => {
    setBizName(config.businessName);
    setChargeGst(config.chargeGst);
    setGstin(config.gstin);
    setInvAddr(config.invoiceAddress);
    setBillFmt(config.billNumberFormat);
    setMaxDisc(String(config.maxStaffDiscountPct));
    setSlotStep(config.slotStepMin);
    setBookDays(String(config.bookUpToDays));
    setMinNotice(String(config.minNoticeMin));
    setHoldReq(String(config.holdWebsiteRequestsMin));
    setOnlineBook(config.onlineBookingEnabled);
  }, [config]);

  const flashSaved = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(''), 2200);
  };

  const billPreview = formatBillNumber(billFmt, 1, config.reportingYear);

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
            Salon Setup
          </h1>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
            Business rules live here, not in the code. Changes apply immediately.
          </p>
        </div>
        {savedToast && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#527B60] dark:text-[#91C49D]">
            <Check className="h-3.5 w-3.5" />
            <span>{savedToast}</span>
          </span>
        )}
      </div>

      {/* Business Group */}
      <section className="space-y-3">
        <h2 className="text-sm font-display font-semibold text-[#806E70] dark:text-[#C2AEB5]">
          Business
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!bizName.trim()) return;
              onUpdateConfig({ businessName: bizName.trim() }, 'Updated business name');
              flashSaved('Business name saved');
            }}
            className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 space-y-3"
          >
            <div>
              <h3 className="text-sm font-display font-semibold">Business</h3>
              <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                Shown on invoices and in messages to clients.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#806E70] mb-1">
                Business name
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
                <button
                  type="submit"
                  className="min-h-[40px] sm:min-h-0 px-4 py-2 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] shrink-0"
                >
                  Save
                </button>
              </div>
            </div>
          </form>

          <TagManagerCard
            title="Gender options"
            description="The choices offered on the client form and in imports."
            items={config.genderOptions}
            placeholder="Add gender option"
            addLabel="Add"
            onAdd={(val) =>
              onUpdateConfig(
                {
                  genderOptions: config.genderOptions.includes(val)
                    ? config.genderOptions
                    : [...config.genderOptions, val],
                },
                `Added gender option ${val}`
              )
            }
            onRemove={(val) =>
              onUpdateConfig(
                { genderOptions: config.genderOptions.filter((g) => g !== val) },
                `Removed gender option ${val}`
              )
            }
          />

          <TagManagerCard
            title="Job titles"
            description="The choices offered for a staff member's job title."
            items={config.jobTitles}
            placeholder="Add job title"
            addLabel="Add"
            onAdd={(val) =>
              onUpdateConfig(
                {
                  jobTitles: config.jobTitles.includes(val)
                    ? config.jobTitles
                    : [...config.jobTitles, val],
                },
                `Added job title ${val}`
              )
            }
            onRemove={(val) =>
              onUpdateConfig(
                { jobTitles: config.jobTitles.filter((j) => j !== val) },
                `Removed job title ${val}`
              )
            }
          />

          <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 space-y-3">
            <div>
              <h3 className="text-sm font-display font-semibold">Reporting year</h3>
              <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                How &ldquo;yearly&rdquo; is counted in reports and top clients.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#806E70] mb-1">Year runs</label>
              <select
                value={config.reportingYear}
                onChange={(e) => {
                  onUpdateConfig(
                    {
                      reportingYear: e.target.value as SalonSetupConfig['reportingYear'],
                    },
                    'Updated reporting year'
                  );
                  flashSaved('Reporting year updated');
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
              >
                <option value="Financial year (April – March)">Financial year (April – March)</option>
                <option value="Calendar year (January – December)">
                  Calendar year (January – December)
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Billing Group */}
      <section className="space-y-3">
        <h2 className="text-sm font-display font-semibold text-[#806E70] dark:text-[#C2AEB5]">
          Billing
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateConfig(
                {
                  chargeGst,
                  gstin: gstin.trim().toUpperCase(),
                  invoiceAddress: invAddr.trim(),
                  billNumberFormat: billFmt.trim() || 'TGR/{FY}/{SEQ:4}',
                  maxStaffDiscountPct: Math.max(0, Math.min(100, Number(maxDisc) || 0)),
                },
                'Saved billing rules'
              );
              flashSaved('Billing rules saved');
            }}
            className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 space-y-3.5 text-sm"
          >
            <div>
              <h3 className="text-sm font-display font-semibold">Invoice &amp; tax rules</h3>
              <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                What appears on bills and invoices, and how they are numbered.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={chargeGst}
                onChange={(e) => setChargeGst(e.target.checked)}
              />
              <span>Charge GST on bills</span>
            </label>

            <div>
              <label className="block text-xs font-medium text-[#806E70] mb-1">GSTIN</label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="27ABCDE1234F1Z5"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#806E70] mb-1">
                Address on invoices
              </label>
              <textarea
                rows={2}
                value={invAddr}
                onChange={(e) => setInvAddr(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#806E70] mb-1">
                Bill number format
              </label>
              <input
                type="text"
                placeholder="TGR/{FY}/{SEQ:4}"
                value={billFmt}
                onChange={(e) => setBillFmt(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
              />
              <p className="mt-1 text-[11px] text-[#806E70] dark:text-[#C2AEB5]">
                First bill this year: <span className="font-mono-tabular">{billPreview}</span> ·
                {' {FY}'} = financial year, {'{SEQ:4}'} = 0001
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#806E70] mb-1">
                Largest discount staff can give without a manager (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={maxDisc}
                onChange={(e) => setMaxDisc(e.target.value)}
                className="w-full sm:w-32 px-3 py-2 text-xs rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
              />
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[40px] sm:min-h-0 px-4 py-2 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
            >
              Save billing details
            </button>
          </form>

          <TagManagerCard
            title="Payment modes"
            description="Offered when taking payment. A bill can be split across several."
            items={config.paymentModes}
            placeholder="Add payment mode"
            addLabel="Add"
            onAdd={(val) =>
              onUpdateConfig(
                {
                  paymentModes: config.paymentModes.includes(val)
                    ? config.paymentModes
                    : [...config.paymentModes, val],
                },
                `Added payment mode ${val}`
              )
            }
            onRemove={(val) =>
              onUpdateConfig(
                { paymentModes: config.paymentModes.filter((p) => p !== val) },
                `Removed payment mode ${val}`
              )
            }
          />
        </div>
      </section>

      {/* Inventory & Booking Groups */}
      <section className="space-y-3">
        <h2 className="text-sm font-display font-semibold text-[#806E70] dark:text-[#C2AEB5]">
          Inventory &amp; Booking
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-4">
            <TagManagerCard
              title="Product categories"
              description="The choices offered when adding a product."
              items={config.productCategories}
              placeholder="Add category"
              addLabel="Add"
              onAdd={(val) =>
                onUpdateConfig(
                  {
                    productCategories: config.productCategories.includes(val)
                      ? config.productCategories
                      : [...config.productCategories, val],
                  },
                  `Added product category ${val}`
                )
              }
              onRemove={(val) =>
                onUpdateConfig(
                  {
                    productCategories: config.productCategories.filter((c) => c !== val),
                  },
                  `Removed product category ${val}`
                )
              }
            />

            <TagManagerCard
              title="Units"
              description="Measurement units available on Inventory items."
              items={config.units}
              placeholder="Add unit (e.g. box)"
              addLabel="Add"
              onAdd={(val) =>
                onUpdateConfig(
                  { units: config.units.includes(val) ? config.units : [...config.units, val] },
                  `Added unit ${val}`
                )
              }
              onRemove={(val) =>
                onUpdateConfig(
                  { units: config.units.filter((u) => u !== val) },
                  `Removed unit ${val}`
                )
              }
            />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateConfig(
                {
                  slotStepMin: slotStep,
                  bookUpToDays: Math.max(1, Number(bookDays) || 30),
                  minNoticeMin: Math.max(0, Number(minNotice) || 0),
                  holdWebsiteRequestsMin: Math.max(5, Number(holdReq) || 60),
                  onlineBookingEnabled: onlineBook,
                },
                'Saved booking rules'
              );
              flashSaved('Booking rules saved');
            }}
            className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-4 sm:p-5 space-y-4 text-xs"
          >
            <div>
              <h3 className="text-sm font-display font-semibold">Booking</h3>
              <p className="text-[#806E70] dark:text-[#C2AEB5]">
                How appointment times are offered when booking.
              </p>
            </div>

            <div>
              <label className="block font-medium text-[#806E70] mb-1.5">Slot step</label>
              <div className="inline-flex p-1 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32]">
                {([15, 30] as const).map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setSlotStep(step)}
                    className={`px-3 py-1 rounded-md font-medium ${
                      slotStep === step
                        ? 'bg-white dark:bg-[#2D2429] text-[#403536] dark:text-[#F4EDEF]'
                        : 'text-[#806E70]'
                    }`}
                  >
                    {step} minutes
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-[#806E70] mb-1">
                  Book up to (days ahead)
                </label>
                <input
                  type="number"
                  min={1}
                  value={bookDays}
                  onChange={(e) => setBookDays(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-medium text-[#806E70] mb-1">
                  Minimum notice (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minNotice}
                  onChange={(e) => setMinNotice(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-medium text-[#806E70] mb-1">
                  Hold website requests (min)
                </label>
                <input
                  type="number"
                  min={5}
                  value={holdReq}
                  onChange={(e) => setHoldReq(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlineBook}
                onChange={(e) => setOnlineBook(e.target.checked)}
              />
              <span>Online booking enabled</span>
            </label>

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[40px] sm:min-h-0 px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
            >
              Save booking rules
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

/* ------------------------- SCREEN 15: WEBSITE CMS ------------------------- */
type WebsiteSectionId =
  | 'Hero'
  | 'About'
  | 'Gallery'
  | 'Brands'
  | 'Testimonials'
  | 'Contact'
  | 'Opening hours'
  | 'Announcement'
  | 'SEO'
  | 'Sections';

const WEBSITE_SECTIONS: WebsiteSectionId[] = [
  'Hero',
  'About',
  'Gallery',
  'Brands',
  'Testimonials',
  'Contact',
  'Opening hours',
  'Announcement',
  'SEO',
  'Sections',
];

export function WebsitePage({
  website,
  staff,
  onUpdateWebsite,
  onNavigate,
}: {
  website: WebsiteConfig;
  staff: StaffMember[];
  onUpdateWebsite: (next: WebsiteConfig, auditSummary: string) => void;
  onNavigate: (route: RouteId) => void;
}) {
  const [section, setSection] = useState<WebsiteSectionId>('Hero');
  const [draft, setDraft] = useState<WebsiteConfig>(website);
  const [savedFlag, setSavedFlag] = useState('');

  const [newBrand, setNewBrand] = useState('');
  const [newTestName, setNewTestName] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryImage, setNewGalleryImage] = useState<string | null>(null);
  const [newGalleryFileName, setNewGalleryFileName] = useState('');
  const [newClosedDate, setNewClosedDate] = useState('');

  const handleGalleryFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewGalleryFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewGalleryImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const saveSection = (label: string) => {
    onUpdateWebsite(draft, `Updated Website → ${label}`);
    setSavedFlag(`${label} saved`);
    window.setTimeout(() => setSavedFlag(''), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#403536] dark:text-[#F4EDEF]">
            Website
          </h1>
          <p className="mt-1 text-sm text-[#806E70] dark:text-[#C2AEB5]">
            Everything your public website shows. Changes appear on the site after it&apos;s published.
          </p>
        </div>
        {savedFlag && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#527B60] dark:text-[#91C49D]">
            <Check className="h-3.5 w-3.5" />
            <span>{savedFlag}</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-5 items-start">
        {/* Vertical Section Sidebar */}
        <nav
          aria-label="Website sections"
          className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-2 flex lg:flex-col gap-1 overflow-x-auto"
        >
          {WEBSITE_SECTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSection(sec)}
              className={`px-3 py-2 rounded-lg text-left text-xs font-medium transition-colors whitespace-nowrap ${
                section === sec
                  ? 'bg-[#E8D1D1] text-[#9A5C6B] dark:bg-[#49323C] dark:text-[#D49AA8]'
                  : 'text-[#806E70] hover:bg-[#F4E9E7] dark:text-[#C2AEB5] dark:hover:bg-[#382B32]'
              }`}
            >
              {sec}
            </button>
          ))}
        </nav>

        {/* Active Section Editor */}
        <div className="rounded-xl bg-white dark:bg-[#2D2429] border border-[#E8DCD8] dark:border-[#493740] p-6 space-y-5">
          {section === 'Hero' && (
            <>
              <div>
                <h2 className="text-base font-display font-semibold">Hero</h2>
                <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                  The first thing visitors see on the home page.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                <div className="space-y-3.5 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="font-medium text-[#806E70]">Eyebrow</label>
                      <span className="font-mono-tabular text-[#806E70]">
                        {draft.hero.eyebrow.length}/40
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={40}
                      value={draft.hero.eyebrow}
                      onChange={(e) =>
                        setDraft({ ...draft, hero: { ...draft.hero, eyebrow: e.target.value } })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="font-medium text-[#806E70]">Headline line 1</label>
                      <span className="font-mono-tabular text-[#806E70]">
                        {draft.hero.headlineLine1.length}/30
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={30}
                      value={draft.hero.headlineLine1}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, headlineLine1: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="font-medium text-[#806E70]">Headline line 2 (italic)</label>
                      <span className="font-mono-tabular text-[#806E70]">
                        {draft.hero.headlineLine2Italic.length}/40
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={40}
                      value={draft.hero.headlineLine2Italic}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, headlineLine2Italic: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="font-medium text-[#806E70]">Subtitle</label>
                      <span className="font-mono-tabular text-[#806E70]">
                        {draft.hero.subtitle.length}/160
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={160}
                      value={draft.hero.subtitle}
                      onChange={(e) =>
                        setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="font-medium text-[#806E70]">Button text</label>
                      <span className="font-mono-tabular text-[#806E70]">
                        {draft.hero.buttonText.length}/24
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={24}
                      value={draft.hero.buttonText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, buttonText: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    />
                  </div>
                </div>

                {/* Live Editorial Hero Preview Card */}
                <div className="rounded-xl bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8] dark:border-[#493740] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="space-y-2.5">
                    <div className="text-[10px] tracking-[0.16em] text-[#9A5C6B] font-medium">
                      {draft.hero.eyebrow}
                    </div>
                    <div className="font-serif-brand text-2xl leading-tight text-[#403536] dark:text-[#F4EDEF]">
                      <div>{draft.hero.headlineLine1}</div>
                      <div className="italic">{draft.hero.headlineLine2Italic}</div>
                    </div>
                    <p className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                      {draft.hero.subtitle}
                    </p>
                    <div className="pt-1 flex items-center gap-3 text-xs">
                      <span className="px-3 py-1.5 rounded-md bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] font-medium">
                        {draft.hero.buttonText}
                      </span>
                      <span className="text-[#9A5C6B] dark:text-[#D49AA8] font-medium">
                        Price list →
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 h-44">
                    <img
                      src={staff[0]?.avatarUrl}
                      alt="Hero tall preview"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover rounded-lg"
                    />
                    <div className="grid grid-rows-2 gap-2 h-full">
                      <img
                        src={staff[1]?.avatarUrl}
                        alt="Hero top preview"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover rounded-lg"
                      />
                      <img
                        src={staff[3]?.avatarUrl}
                        alt="Hero bottom preview"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => saveSection('Hero')}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </>
          )}

          {section === 'About' && (
            <div className="space-y-4 text-xs">
              <div>
                <h2 className="text-base font-display font-semibold">About</h2>
                <p className="text-[#806E70] dark:text-[#C2AEB5]">
                  Your story, shown on the home page.
                </p>
              </div>
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.about.show}
                  onChange={(e) =>
                    setDraft({ ...draft, about: { ...draft.about, show: e.target.checked } })
                  }
                />
                <span>Show the About section</span>
              </label>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-medium text-[#806E70]">About heading</label>
                  <span className="font-mono-tabular text-[#806E70]">
                    {draft.about.heading.length}/60
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.about.heading}
                  onChange={(e) =>
                    setDraft({ ...draft, about: { ...draft.about, heading: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-medium text-[#806E70]">About story</label>
                  <span className="font-mono-tabular text-[#806E70]">
                    {draft.about.story.length}/1200
                  </span>
                </div>
                <textarea
                  rows={5}
                  maxLength={1200}
                  value={draft.about.story}
                  onChange={(e) =>
                    setDraft({ ...draft, about: { ...draft.about, story: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
              <button
                type="button"
                onClick={() => saveSection('About')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}

          {section === 'Gallery' && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-display font-semibold">Gallery</h2>
                  <p className="text-[#806E70] dark:text-[#C2AEB5]">
                    Photos of your work, in the order shown on the site (up to 60).
                  </p>
                </div>
                <span className="font-mono-tabular text-[#806E70]">
                  {draft.gallery.items.length}/60
                </span>
              </div>

              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.gallery.showPage}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      gallery: { ...draft.gallery, showPage: e.target.checked },
                    })
                  }
                />
                <span>Show the Gallery page</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {draft.gallery.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] flex items-center gap-3"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-12 w-12 rounded-lg object-cover border border-[#E8DCD8] dark:border-[#493740] shrink-0"
                      />
                    ) : (
                      <div
                        className={`h-12 w-12 rounded-lg bg-gradient-to-br ${item.accentTone} shrink-0 flex items-center justify-center text-[#806E70]`}
                      >
                        <ImageIcon className="h-4 w-4" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="font-medium text-sm truncate">
                        {idx + 1}. {item.title}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#806E70]">Done by:</span>
                        <select
                          value={item.doneBy}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              gallery: {
                                ...draft.gallery,
                                items: draft.gallery.items.map((g) =>
                                  g.id === item.id ? { ...g, doneBy: e.target.value } : g
                                ),
                              },
                            })
                          }
                          className="px-2 py-0.5 rounded border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429]"
                        >
                          <option value="not set">not set</option>
                          {staff.map((st) => (
                            <option key={st.id} value={st.name}>
                              {st.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          gallery: {
                            ...draft.gallery,
                            items: draft.gallery.items.filter((g) => g.id !== item.id),
                          },
                        })
                      }
                      className="p-1 text-[#806E70] hover:text-[#A64F59]"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl border border-dashed border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] space-y-3">
                <div className="text-xs font-medium text-[#806E70] dark:text-[#C2AEB5]">
                  Add new gallery photo from PC
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] hover:bg-[#F4E9E7]">
                    <ImageIcon className="h-4 w-4 text-[#9A5C6B] dark:text-[#D49AA8]" />
                    <span>{newGalleryFileName ? 'Change photo' : 'Choose photo from PC...'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleGalleryFileSelect}
                      className="sr-only"
                    />
                  </label>
                  {newGalleryImage && (
                    <div className="flex items-center gap-2">
                      <img
                        src={newGalleryImage}
                        alt="Preview"
                        className="h-10 w-10 rounded-lg object-cover border border-[#E8DCD8]"
                      />
                      <span className="text-[11px] text-[#806E70] truncate max-w-[140px]">
                        {newGalleryFileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNewGalleryImage(null);
                          setNewGalleryFileName('');
                        }}
                        className="text-xs text-[#A64F59]"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={newGalleryTitle}
                    onChange={(e) => setNewGalleryTitle(e.target.value)}
                    placeholder="Photo caption (e.g. Balayage highlights)"
                    className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-white dark:bg-[#2D2429] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newGalleryTitle.trim()) return;
                      setDraft({
                        ...draft,
                        gallery: {
                          ...draft.gallery,
                          items: [
                            ...draft.gallery.items,
                            {
                              id: `gal-${Date.now()}`,
                              title: newGalleryTitle.trim(),
                              doneBy: 'not set',
                              accentTone: 'from-[#EAE1D8] to-[#D6C8BA]',
                              imageUrl: newGalleryImage || undefined,
                            },
                          ],
                        },
                      });
                      setNewGalleryTitle('');
                      setNewGalleryImage(null);
                      setNewGalleryFileName('');
                    }}
                    disabled={draft.gallery.items.length >= 60}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E] disabled:opacity-45"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add photo ({draft.gallery.items.length}/60)</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => saveSection('Gallery')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}

          {section === 'Brands' && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between">
                <div>
                  <h2 className="text-base font-display font-semibold">Brands</h2>
                  <p className="text-[#806E70] dark:text-[#C2AEB5]">
                    Product brands you use, shown as a row of logos on the home page.
                  </p>
                </div>
                <span className="font-mono-tabular text-[#806E70]">
                  {draft.brands.items.length}/30
                </span>
              </div>

              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={draft.brands.showOnHome}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brands: { ...draft.brands, showOnHome: e.target.checked },
                    })
                  }
                />
                <span>Show on the home page</span>
              </label>

              {draft.brands.items.length === 0 ? (
                <p className="p-4 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] text-[#806E70]">
                  No brands yet (hidden on home page while empty). Add the brands you use in the salon.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {draft.brands.items.map((b) => (
                    <span
                      key={b.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8]"
                    >
                      {b.name}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="Brand name (e.g. L'Oréal Professionnel)"
                  className="px-3 py-1.5 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newBrand.trim()) return;
                    setDraft({
                      ...draft,
                      brands: {
                        ...draft.brands,
                        items: [
                          ...draft.brands.items,
                          { id: `br-${Date.now()}`, name: newBrand.trim() },
                        ],
                      },
                    });
                    setNewBrand('');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#E8DCD8]"
                >
                  Add brand
                </button>
              </div>
              <button
                type="button"
                onClick={() => saveSection('Brands')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}

          {section === 'Testimonials' && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between">
                <div>
                  <h2 className="text-base font-display font-semibold">Testimonials</h2>
                  <p className="text-[#806E70] dark:text-[#C2AEB5]">
                    Only add real reviews you have permission to share.
                  </p>
                </div>
                <span className="font-mono-tabular text-[#806E70]">
                  {draft.testimonials.items.length}/30
                </span>
              </div>

              {draft.testimonials.items.length === 0 ? (
                <p className="p-4 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] text-[#806E70]">
                  No testimonials yet (hidden on home page while empty).
                </p>
              ) : (
                <div className="space-y-2">
                  {draft.testimonials.items.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] border border-[#E8DCD8]"
                    >
                      <div className="font-semibold">{t.customerName}</div>
                      <p className="text-[#806E70] mt-0.5">&ldquo;{t.quote}&rdquo;</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newTestName}
                  onChange={(e) => setNewTestName(e.target.value)}
                  placeholder="Customer name"
                  className="px-3 py-1.5 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
                <input
                  type="text"
                  value={newTestQuote}
                  onChange={(e) => setNewTestQuote(e.target.value)}
                  placeholder="Short review quote"
                  className="px-3 py-1.5 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!newTestName.trim() || !newTestQuote.trim()) return;
                    setDraft({
                      ...draft,
                      testimonials: {
                        ...draft.testimonials,
                        items: [
                          ...draft.testimonials.items,
                          {
                            id: `tm-${Date.now()}`,
                            customerName: newTestName.trim(),
                            service: 'Salon visit',
                            quote: newTestQuote.trim(),
                          },
                        ],
                      },
                    });
                    setNewTestName('');
                    setNewTestQuote('');
                  }}
                  className="px-3 py-2 rounded-lg border border-[#E8DCD8]"
                >
                  Add testimonial
                </button>
                <button
                  type="button"
                  onClick={() => saveSection('Testimonials')}
                  className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
                >
                  Save
                </button>
              </div>
            </div>
          )}

          {section === 'Contact' && (
            <div className="space-y-3.5 text-xs">
              <div>
                <h2 className="text-base font-display font-semibold">Contact</h2>
                <p className="text-[#806E70] dark:text-[#C2AEB5]">
                  Shown in the footer, on the Contact page and in Google results.
                </p>
              </div>
              <div>
                <label className="block font-medium text-[#806E70] mb-1">
                  Address ({draft.contact.address.length}/300)
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={draft.contact.address}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...draft.contact, address: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#806E70] mb-1">Phone (+91)</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={draft.contact.phone}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, phone: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#806E70] mb-1">WhatsApp (+91)</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={draft.contact.whatsapp}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, whatsapp: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] font-mono-tabular"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#806E70] mb-1">Maps link</label>
                  <input
                    type="url"
                    value={draft.contact.mapsLink}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, mapsLink: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#806E70] mb-1">Instagram link</label>
                  <input
                    type="url"
                    value={draft.contact.instagramLink}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, instagramLink: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => saveSection('Contact')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}

          {section === 'Opening hours' && (
            <div className="space-y-4 text-xs">
              <div>
                <h2 className="text-base font-display font-semibold">Opening hours</h2>
                <p className="text-[#806E70] dark:text-[#C2AEB5]">
                  Shown on the Contact page and in Google results.
                </p>
              </div>
              <div className="space-y-2">
                {draft.openingHours.days.map((d, idx) => (
                  <div key={d.day} className="flex flex-wrap items-center gap-3 py-1">
                    <span className="w-24 font-medium">{d.day}</span>
                    <input
                      type="time"
                      disabled={d.closed}
                      value={d.open}
                      onChange={(e) => {
                        const copy = [...draft.openingHours.days];
                        copy[idx] = { ...d, open: e.target.value };
                        setDraft({ ...draft, openingHours: { ...draft.openingHours, days: copy } });
                      }}
                      className="px-2 py-1 rounded border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] disabled:opacity-45"
                    />
                    <span>to</span>
                    <input
                      type="time"
                      disabled={d.closed}
                      value={d.close}
                      onChange={(e) => {
                        const copy = [...draft.openingHours.days];
                        copy[idx] = { ...d, close: e.target.value };
                        setDraft({ ...draft, openingHours: { ...draft.openingHours, days: copy } });
                      }}
                      className="px-2 py-1 rounded border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32] disabled:opacity-45"
                    />
                    <label className="inline-flex items-center gap-1.5 ml-2">
                      <input
                        type="checkbox"
                        checked={d.closed}
                        onChange={(e) => {
                          const copy = [...draft.openingHours.days];
                          copy[idx] = { ...d, closed: e.target.checked };
                          setDraft({
                            ...draft,
                            openingHours: { ...draft.openingHours, days: copy },
                          });
                        }}
                      />
                      <span>Closed</span>
                    </label>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="date"
                  value={newClosedDate}
                  onChange={(e) => setNewClosedDate(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E8DCD8] dark:border-[#493740]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newClosedDate) return;
                    setDraft({
                      ...draft,
                      openingHours: {
                        ...draft.openingHours,
                        closedDates: [...draft.openingHours.closedDates, newClosedDate],
                      },
                    });
                    setNewClosedDate('');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#E8DCD8]"
                >
                  Add closed date
                </button>
              </div>
              <button
                type="button"
                onClick={() => saveSection('Opening hours')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}

          {section === 'Announcement' && (
            <div className="space-y-3.5 text-xs">
              <div>
                <h2 className="text-base font-display font-semibold">Announcement</h2>
                <p className="text-[#806E70] dark:text-[#C2AEB5]">
                  A short line across the top of every page. Disappears after end date.
                </p>
              </div>
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={draft.announcement.show}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      announcement: { ...draft.announcement, show: e.target.checked },
                    })
                  }
                />
                <span>Show the announcement</span>
              </label>
              <div>
                <label className="block font-medium text-[#806E70] mb-1">
                  Announcement ({draft.announcement.text.length}/100)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={draft.announcement.text}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      announcement: { ...draft.announcement, text: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#806E70] mb-1">
                    Announcement link
                  </label>
                  <input
                    type="text"
                    value={draft.announcement.link}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        announcement: { ...draft.announcement, link: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#806E70] mb-1">
                    End date (optional)
                  </label>
                  <input
                    type="date"
                    value={draft.announcement.endDate}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        announcement: { ...draft.announcement, endDate: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => saveSection('Announcement')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}

          {section === 'SEO' && (
            <div className="space-y-5 text-xs">
              <div>
                <h2 className="text-base font-display font-semibold">SEO</h2>
                <p className="text-[#806E70] dark:text-[#C2AEB5]">
                  How each page appears in Google. Live SERP preview updates as you type.
                </p>
              </div>
              {(
                [
                  ['Home page', 'homeTitle', 'homeDesc', 'yoursite.com'],
                  ['Services page', 'servicesTitle', 'servicesDesc', 'yoursite.com › services'],
                  ['Team page', 'teamTitle', 'teamDesc', 'yoursite.com › team'],
                  ['Gallery page', 'galleryTitle', 'galleryDesc', 'yoursite.com › gallery'],
                  ['Contact page', 'contactTitle', 'contactDesc', 'yoursite.com › contact'],
                  ['Book page', 'bookTitle', 'bookDesc', 'yoursite.com › book'],
                ] as const
              ).map(([label, tKey, dKey, url]) => (
                <div
                  key={tKey}
                  className="p-4 rounded-xl border border-[#E8DCD8] dark:border-[#493740] grid grid-cols-1 lg:grid-cols-2 gap-4"
                >
                  <div className="space-y-2">
                    <div className="font-semibold text-sm">{label}</div>
                    <input
                      type="text"
                      maxLength={60}
                      value={draft.seo[tKey]}
                      onChange={(e) =>
                        setDraft({ ...draft, seo: { ...draft.seo, [tKey]: e.target.value } })
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    />
                    <textarea
                      rows={2}
                      maxLength={160}
                      value={draft.seo[dKey]}
                      onChange={(e) =>
                        setDraft({ ...draft, seo: { ...draft.seo, [dKey]: e.target.value } })
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[#E8DCD8] dark:border-[#493740] bg-[#F4E9E7] dark:bg-[#382B32]"
                    />
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4E9E7] dark:bg-[#382B32] space-y-1">
                    <div className="text-[11px] text-[#806E70]">{url}</div>
                    <div className="text-sm font-medium text-[#54758C] dark:text-[#94BBD4]">
                      {draft.seo[tKey]}
                    </div>
                    <div className="text-xs text-[#806E70] dark:text-[#C2AEB5]">
                      {draft.seo[dKey]}
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => saveSection('SEO')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}

          {section === 'Sections' && (
            <div className="space-y-4 text-xs">
              <div>
                <h2 className="text-base font-display font-semibold">Home page sections</h2>
                <p className="text-[#806E70] dark:text-[#C2AEB5]">
                  Switch sections of the home page on or off. An empty section is hidden anyway.
                </p>
              </div>
              <div className="divide-y divide-[#E8DCD8] dark:divide-[#493740] border border-[#E8DCD8] dark:border-[#493740] rounded-lg">
                {(
                  [
                    ['services', 'Services', 'Service category cards linking to the services page.'],
                    ['brands', 'Brands', 'Logos of the brands you use (Website → Brands).'],
                    ['about', 'About', 'Your story and photo.'],
                    ['team', 'Team', 'Staff marked "Show on website".'],
                    ['testimonials', 'Testimonials', 'Customer reviews (Website → Testimonials).'],
                    ['gallery', 'Gallery', 'A few gallery photos with a link to the full Gallery page.'],
                    ['visitUs', 'Visit us', 'Opening hours, address and map button.'],
                  ] as const
                ).map(([key, title, desc]) => (
                  <label
                    key={key}
                    className="p-3.5 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <div className="font-medium text-sm">{title}</div>
                      <div className="text-[#806E70] dark:text-[#C2AEB5]">{desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={draft.sections[key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          sections: { ...draft.sections, [key]: e.target.checked },
                        })
                      }
                    />
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('staff')}
                  className="inline-flex items-center gap-1 text-[#9A5C6B] dark:text-[#D49AA8] hover:underline"
                >
                  <span>Staff — tick &ldquo;Show on website&rdquo;, add a photo and bio</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex items-center gap-1 text-[#9A5C6B] dark:text-[#D49AA8] hover:underline"
                >
                  <span>Services — add photos</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => saveSection('Sections')}
                className="px-4 py-2 rounded-lg font-medium bg-[#9A5C6B] hover:bg-[#854C5B] text-white dark:bg-[#D49AA8] dark:hover:bg-[#C28695] dark:text-[#211B1E]"
              >
                Save
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
