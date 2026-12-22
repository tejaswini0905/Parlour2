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
        'bg-[#F8EBD9] text-[#A47739] ring-1 ring-inset ring-[#A47739]/25 dark:bg-[#362A20] dark:text-[#E3B36F] dark:ring-[#E3B36F]/25',
      dotClass: 'bg-[#A47739] dark:bg-[#E3B36F]',
      label: 'Pending',
    },
    Confirmed: {
      classes:
        'bg-[#EAF1F5] text-[#4D6C82] ring-1 ring-inset ring-[#4D6C82]/25 dark:bg-[#212E37] dark:text-[#94BBD4] dark:ring-[#94BBD4]/25',
      dotClass: 'bg-[#4D6C82] dark:bg-[#94BBD4]',
      label: 'Confirmed',
    },
    'In Progress': {
      classes:
        'bg-[#F3E0E5] text-[#852C49] ring-1 ring-inset ring-[#852C49]/25 dark:bg-[#49323C] dark:text-[#D49AA8] dark:ring-[#D49AA8]/25',
      dotClass: 'bg-[#852C49] dark:bg-[#D49AA8]',
      label: 'In Progress',
    },
    Completed: {
      classes:
        'bg-[#E6EEE7] text-[#53765F] ring-1 ring-inset ring-[#53765F]/25 dark:bg-[#223228] dark:text-[#91C49D] dark:ring-[#91C49D]/25',
      dotClass: 'bg-[#53765F] dark:bg-[#91C49D]',
      label: 'Completed',
    },
    Cancelled: {
      classes:
        'bg-[#F8F0ED] text-[#786A70] ring-1 ring-inset ring-[#786A70]/25 dark:bg-[#382B32] dark:text-[#C2AEB5] dark:ring-[#C2AEB5]/25',
      dotClass: 'bg-[#786A70] dark:bg-[#C2AEB5]',
      label: 'Cancelled',
    },
    'No-show': {
      classes:
        'bg-[#F9EAEC] text-[#A64F59] ring-1 ring-inset ring-[#A64F59]/25 dark:bg-[#3B2329] dark:text-[#E59AA2] dark:ring-[#E59AA2]/25',
      dotClass: 'bg-[#A64F59] dark:bg-[#E59AA2]',
      label: 'No-show',
    },
    Expired: {
      classes:
        'bg-[#F8EBD9] text-[#A47739] ring-1 ring-inset ring-[#A47739]/25 dark:bg-[#362A20] dark:text-[#E3B36F] dark:ring-[#E3B36F]/25',
      dotClass: 'bg-[#A47739] dark:bg-[#E3B36F]',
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
        'bg-[#E6EEE7] text-[#53765F] ring-1 ring-inset ring-[#53765F]/25 dark:bg-[#223228] dark:text-[#91C49D] dark:ring-[#91C49D]/25',
      dotClass: 'bg-[#53765F] dark:bg-[#91C49D]',
      label: 'Paid',
    },
    Pending: {
      classes:
        'bg-[#F8EBD9] text-[#A47739] ring-1 ring-inset ring-[#A47739]/25 dark:bg-[#362A20] dark:text-[#E3B36F] dark:ring-[#E3B36F]/25',
      dotClass: 'bg-[#A47739] dark:bg-[#E3B36F]',
      label: 'Pending',
    },
    Partial: {
      classes:
        'bg-[#EAF1F5] text-[#4D6C82] ring-1 ring-inset ring-[#4D6C82]/25 dark:bg-[#212E37] dark:text-[#94BBD4] dark:ring-[#94BBD4]/25',
      dotClass: 'bg-[#4D6C82] dark:bg-[#94BBD4]',
      label: 'Partial',
    },
    Refunded: {
      classes:
        'bg-[#F9EAEC] text-[#A64F59] ring-1 ring-inset ring-[#A64F59]/25 dark:bg-[#3B2329] dark:text-[#E59AA2] dark:ring-[#E59AA2]/25',
      dotClass: 'bg-[#A64F59] dark:bg-[#E59AA2]',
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
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E6EEE7] text-[#53765F] ring-1 ring-inset ring-[#53765F]/25 dark:bg-[#223228] dark:text-[#91C49D] dark:ring-[#91C49D]/25 text-xs font-medium whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Agreed</span>
      </span>
    );
  }
  if (consent === 'No messages') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F9EAEC] text-[#A64F59] ring-1 ring-inset ring-[#A64F59]/25 dark:bg-[#3B2329] dark:text-[#E59AA2] dark:ring-[#E59AA2]/25 text-xs font-medium whitespace-nowrap">
        <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>No messages</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F8F0ED] text-[#786A70] ring-1 ring-inset ring-[#786A70]/25 dark:bg-[#382B32] dark:text-[#C2AEB5] dark:ring-[#C2AEB5]/25 text-xs font-medium whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Not agreed</span>
    </span>
  );
}

export function WebsiteVisibilityState({ visible }: { visible: boolean }) {
  return visible ? (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E6EEE7] text-[#53765F] ring-1 ring-inset ring-[#53765F]/25 dark:bg-[#223228] dark:text-[#91C49D] dark:ring-[#91C49D]/25 text-xs font-medium whitespace-nowrap">
      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Visible</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F8F0ED] text-[#786A70] ring-1 ring-inset ring-[#786A70]/25 dark:bg-[#382B32] dark:text-[#C2AEB5] dark:ring-[#C2AEB5]/25 text-xs font-medium whitespace-nowrap">
      <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Hidden</span>
    </span>
  );
}

export function NewServiceMarker() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8EBD9] text-[#A47739] ring-1 ring-inset ring-[#A47739]/25 dark:bg-[#362A20] dark:text-[#E3B36F] dark:ring-[#E3B36F]/25 text-[11px] font-semibold whitespace-nowrap">
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>New</span>
    </span>
  );
}
