import {
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { AppointmentStatus, WhatsAppConsent } from '../types';

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const config: Record<
    AppointmentStatus,
    { classes: string; dotClass: string; label: string }
  > = {
    Requested: {
      classes:
        'bg-amber-50/90 text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:bg-[#2E2212] dark:text-[#F6C478] dark:ring-amber-400/25',
      dotClass: 'bg-amber-500 dark:bg-[#F6C478]',
      label: 'Pending',
    },
    Confirmed: {
      classes:
        'bg-indigo-50/90 text-indigo-700 ring-1 ring-inset ring-indigo-500/25 dark:bg-[#1A1F38] dark:text-[#A5B4FC] dark:ring-indigo-400/25',
      dotClass: 'bg-indigo-600 dark:bg-[#A5B4FC]',
      label: 'Confirmed',
    },
    'In Progress': {
      classes:
        'bg-purple-50/90 text-purple-700 ring-1 ring-inset ring-purple-500/25 dark:bg-[#27193B] dark:text-[#D8B4FE] dark:ring-purple-400/25',
      dotClass: 'bg-purple-600 dark:bg-[#D8B4FE]',
      label: 'In Progress',
    },
    Completed: {
      classes:
        'bg-emerald-50/90 text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:bg-[#112A1E] dark:text-[#6EE7B7] dark:ring-emerald-400/25',
      dotClass: 'bg-emerald-600 dark:bg-[#6EE7B7]',
      label: 'Completed',
    },
    Cancelled: {
      classes:
        'bg-stone-100 text-stone-600 ring-1 ring-inset ring-stone-500/20 dark:bg-[#24211F] dark:text-[#A8A29E] dark:ring-stone-500/25',
      dotClass: 'bg-stone-400 dark:bg-[#A8A29E]',
      label: 'Cancelled',
    },
    'No-show': {
      classes:
        'bg-rose-50/90 text-rose-700 ring-1 ring-inset ring-rose-500/25 dark:bg-[#2E1418] dark:text-[#FDA4AF] dark:ring-rose-400/25',
      dotClass: 'bg-rose-600 dark:bg-[#FDA4AF]',
      label: 'No-show',
    },
    Expired: {
      classes:
        'bg-orange-50/90 text-orange-700 ring-1 ring-inset ring-orange-500/25 dark:bg-[#2D1F12] dark:text-[#FDBA74] dark:ring-orange-400/25',
      dotClass: 'bg-orange-500 dark:bg-[#FDBA74]',
      label: 'Expired',
    },
  };

  const { classes, dotClass, label } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 ${classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function BillStatusBadge({
  status,
}: {
  status: 'Paid' | 'Pending' | 'Partial' | 'Refunded';
}) {
  const config: Record<
    'Paid' | 'Pending' | 'Partial' | 'Refunded',
    { classes: string; dotClass: string; label: string }
  > = {
    Paid: {
      classes:
        'bg-emerald-50/90 text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:bg-[#112A1E] dark:text-[#6EE7B7] dark:ring-emerald-400/25',
      dotClass: 'bg-emerald-600 dark:bg-[#6EE7B7]',
      label: 'Paid',
    },
    Pending: {
      classes:
        'bg-amber-50/90 text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:bg-[#2E2212] dark:text-[#F6C478] dark:ring-amber-400/25',
      dotClass: 'bg-amber-500 dark:bg-[#F6C478]',
      label: 'Pending',
    },
    Partial: {
      classes:
        'bg-indigo-50/90 text-indigo-700 ring-1 ring-inset ring-indigo-500/25 dark:bg-[#1A1F38] dark:text-[#A5B4FC] dark:ring-indigo-400/25',
      dotClass: 'bg-indigo-600 dark:bg-[#A5B4FC]',
      label: 'Partial',
    },
    Refunded: {
      classes:
        'bg-rose-50/90 text-rose-700 ring-1 ring-inset ring-rose-500/25 dark:bg-[#2E1418] dark:text-[#FDA4AF] dark:ring-rose-400/25',
      dotClass: 'bg-rose-600 dark:bg-[#FDA4AF]',
      label: 'Refunded',
    },
  };

  const { classes, dotClass, label } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 ${classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function WhatsAppConsentText({ consent }: { consent: WhatsAppConsent }) {
  if (consent === 'Agreed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50/90 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-[#112A1E] dark:text-[#6EE7B7] text-xs font-medium whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Agreed</span>
      </span>
    );
  }
  if (consent === 'No messages') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-50/90 text-rose-700 ring-1 ring-inset ring-rose-500/20 dark:bg-[#2E1418] dark:text-[#FDA4AF] text-xs font-medium whitespace-nowrap">
        <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>No messages</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 ring-1 ring-inset ring-stone-400/20 dark:bg-[#24211F] dark:text-[#A19B95] text-xs font-medium whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Not agreed</span>
    </span>
  );
}

export function WebsiteVisibilityState({ visible }: { visible: boolean }) {
  return visible ? (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50/90 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:bg-[#112A1E] dark:text-[#6EE7B7] text-xs font-medium whitespace-nowrap">
      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Visible</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 ring-1 ring-inset ring-stone-400/20 dark:bg-[#24211F] dark:text-[#A19B95] text-xs font-medium whitespace-nowrap">
      <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Hidden</span>
    </span>
  );
}

export function NewServiceMarker() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:bg-[#2E2212] dark:text-[#F6C478] text-[11px] font-semibold whitespace-nowrap">
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>New</span>
    </span>
  );
}
