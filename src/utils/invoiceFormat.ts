import { SalonSetupConfig } from '../types';

export function getFiscalPeriodLabel(
  reportingYear?: SalonSetupConfig['reportingYear']
): string {
  return reportingYear === 'Calendar year (January – December)' ? '2026' : '2026-27';
}

export function formatBillNumber(
  format: string,
  seqNumber: number,
  reportingYear?: SalonSetupConfig['reportingYear']
): string {
  const trimmed = format.trim() || 'TGR/{FY}/{SEQ:4}';
  const fy = getFiscalPeriodLabel(reportingYear);
  let result = trimmed.replace(/\{FY\}/gi, fy);

  if (/\{SEQ(?::(\d+))?\}/i.test(result)) {
    result = result.replace(/\{SEQ(?::(\d+))?\}/gi, (_, digits) =>
      String(seqNumber).padStart(Number(digits) || 4, '0')
    );
  } else {
    const seqStr = String(seqNumber).padStart(4, '0');
    result =
      result.endsWith('/') || result.endsWith('-')
        ? `${result}${seqStr}`
        : `${result}/${seqStr}`;
  }

  return result;
}
