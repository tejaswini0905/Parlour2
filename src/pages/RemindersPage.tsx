import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cake,
  CalendarClock,
  Check,
  Clock,
  Info,
  Mail,
  MessageSquare,
  Pencil,
  Plus,
  Send,
  Smartphone,
  X,
} from 'lucide-react';
import {
  Appointment,
  Client,
  ReminderCampaign,
  ReminderLog,
  ReminderTemplate,
} from '../types';

interface RemindersPageProps {
  clients: Client[];
  appointments?: Appointment[];
  templates: ReminderTemplate[];
  campaigns: ReminderCampaign[];
  logs: ReminderLog[];
  onLogSend: (log: Omit<ReminderLog, 'id'>) => void;
  onSaveTemplate: (tpl: Omit<ReminderTemplate, 'id' | 'updatedAt'>) => void;
  onCreateCampaign: (cmp: Omit<ReminderCampaign, 'id' | 'createdAt'>) => void;
}

type ReminderTab = 'Upcoming' | 'Sent' | 'Scheduled / Automated' | 'Templates';
type ChannelType = 'WhatsApp' | 'SMS' | 'Email';

const CHANNEL_BADGE_STYLES: Record<ChannelType, string> = {
  WhatsApp:
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]',
  SMS: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-[#142538] dark:text-[#7DD3FC] dark:border-[#233E5C]',
  Email:
    'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-[#251A3A] dark:text-[#C4B5FD] dark:border-[#3F2D63]',
};

function ChannelBadge({ channel }: { channel: ChannelType }) {
  const Icon =
    channel === 'WhatsApp' ? MessageSquare : channel === 'SMS' ? Smartphone : Mail;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${CHANNEL_BADGE_STYLES[channel]}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{channel}</span>
    </span>
  );
}

export function RemindersPage({
  clients,
  appointments = [],
  templates,
  campaigns,
  logs,
  onLogSend,
  onSaveTemplate,
  onCreateCampaign,
}: RemindersPageProps) {
  const [activeTab, setActiveTab] = useState<ReminderTab>('Upcoming');
  const [channelFilter, setChannelFilter] = useState<'All' | ChannelType>('All');

  // Compose & Send Modal
  const [sendTarget, setSendTarget] = useState<Client | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<ChannelType>('WhatsApp');
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || '');
  const [customMessage, setCustomMessage] = useState('');
  const [composeType, setComposeType] = useState<ReminderLog['type']>('We miss you');

  // Template / Campaign creation
  const [newTplOpen, setNewTplOpen] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplCat, setTplCat] = useState<ReminderTemplate['category']>('Offer');
  const [tplBody, setTplBody] = useState('');

  const [newCmpOpen, setNewCmpOpen] = useState(false);
  const [cmpTitle, setCmpTitle] = useState('');
  const [cmpAudience, setCmpAudience] = useState('WhatsApp Agreed clients');

  const birthdaysToday = useMemo(
    () => clients.filter((c) => c.birthday.toLowerCase() === '10 dec'),
    [clients]
  );

  const upcomingBirthdays = useMemo(() => {
    const next7 = ['11 dec', '12 dec', '13 dec', '14 dec', '15 dec', '16 dec', '17 dec'];
    return clients.filter((c) => next7.includes(c.birthday.toLowerCase()));
  }, [clients]);

  // Exact 6 "We miss you" clients (60+ days inactive / no visits yet) matching Screen 05
  const weMissYouClients = useMemo(() => {
    const targetIds = new Set(['cli-9', 'cli-10', 'cli-13', 'cli-20', 'cli-16', 'cli-18']);
    return clients.filter((c) => targetIds.has(c.id));
  }, [clients]);

  const upcomingAppointmentsContext = useMemo(
    () =>
      appointments.filter(
        (a) => a.dateISO >= '2026-12-10' && a.status !== 'Cancelled' && a.status !== 'Completed'
      ),
    [appointments]
  );

  const hydrateTemplate = (
    tpl: ReminderTemplate | undefined,
    client: Client,
    fallbackContext?: string
  ) => {
    const base =
      tpl?.body ||
      `Hi {{client_name}}, friendly reminder from The Glaamm Room${fallbackContext ? ` regarding ${fallbackContext}` : ''}.`;
    return base
      .replace('{{client_name}}', client.name)
      .replace('{{last_visit}}', client.lastVisit || 'No visits yet');
  };

  const openSendComposer = (
    client: Client,
    options?: {
      type?: ReminderLog['type'];
      channel?: ChannelType;
      templateId?: string;
      previewOverride?: string;
    }
  ) => {
    const chosenTpl =
      templates.find((t) => t.id === options?.templateId) || templates[0];
    setSelectedTemplateId(chosenTpl?.id || '');
    setSelectedChannel(options?.channel || 'WhatsApp');
    setComposeType(options?.type || 'We miss you');
    setCustomMessage(
      options?.previewOverride || hydrateTemplate(chosenTpl, client)
    );
    setSendTarget(client);
  };

  const handleOneClickSendNow = (
    client: Client,
    channel: ChannelType,
    type: ReminderLog['type'],
    tpl: ReminderTemplate | undefined,
    preview: string
  ) => {
    // Respect consent check: open composer warning when not Agreed
    if (client.whatsapp !== 'Agreed') {
      openSendComposer(client, {
        type,
        channel,
        templateId: tpl?.id,
        previewOverride: preview,
      });
      return;
    }

    onLogSend({
      clientId: client.id,
      clientName: client.name,
      mobile: client.mobile,
      type,
      templateName: tpl?.name || 'Quick Reminder',
      messagePreview: preview,
      sentAt: 'Dec 10, 2026, 22:45',
      sentLabel: '10 Dec',
      sentBy: 'Parasharam',
      channel,
    });
  };

  const handleConfirmSend = () => {
    if (!sendTarget) return;
    const tpl = templates.find((t) => t.id === selectedTemplateId);
    onLogSend({
      clientId: sendTarget.id,
      clientName: sendTarget.name,
      mobile: sendTarget.mobile,
      type: composeType,
      templateName: tpl?.name || 'Custom WhatsApp Note',
      messagePreview: customMessage,
      sentAt: 'Dec 10, 2026, 22:45',
      sentLabel: '10 Dec',
      sentBy: 'Parasharam',
      channel: selectedChannel,
    });
    setSendTarget(null);
  };

  const filteredLogs = useMemo(() => {
    if (channelFilter === 'All') return logs;
    return logs.filter((l) => (l.channel || 'WhatsApp') === channelFilter);
  }, [logs, channelFilter]);

  const filteredUpcomingApts = useMemo(() => {
    return upcomingAppointmentsContext.filter((apt) => {
      const channel: ChannelType = apt.source === 'Website' ? 'WhatsApp' : 'SMS';
      return channelFilter === 'All' || channelFilter === channel;
    });
  }, [upcomingAppointmentsContext, channelFilter]);

  const filteredWeMissYou = useMemo(() => {
    return weMissYouClients
      .map((client, index) => ({
        client,
        channel: (index % 4 === 3 ? 'SMS' : index % 5 === 4 ? 'Email' : 'WhatsApp') as ChannelType,
      }))
      .filter((entry) => channelFilter === 'All' || channelFilter === entry.channel);
  }, [weMissYouClients, channelFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-stone-900 dark:text-[#F5F5F4]">
              Reminders
            </h1>
            <span
              title="Every send previews consent status and logs the outbound message in Sent history."
              className="text-stone-400 cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-500 dark:text-[#A19B95]">
            Upcoming follow-ups, birthday wishes, automated rules, and logged outbound messages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setNewTplOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#342F2D] text-stone-700 dark:text-[#D5CEC7] hover:bg-stone-50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New template</span>
          </button>
          <button
            type="button"
            onClick={() => setNewCmpOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white shadow-xs whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New campaign</span>
          </button>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Reminder views"
          className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-[#221F1D] border border-stone-200 dark:border-[#322E2B] overflow-x-auto max-w-full sm:inline-flex sm:flex-wrap"
        >
          {(
            ['Upcoming', 'Sent', 'Scheduled / Automated', 'Templates'] as ReminderTab[]
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-white dark:bg-[#171514] text-stone-900 dark:text-[#F5F5F4] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 dark:text-[#B8B1AA] dark:hover:text-[#F4F1EE]'
              }`}
            >
              {tab}
              {tab === 'Upcoming' && (
                <span className="ml-1.5 font-mono-tabular text-[11px] text-stone-400">
                  {weMissYouClients.length + birthdaysToday.length + upcomingAppointmentsContext.length}
                </span>
              )}
              {tab === 'Sent' && (
                <span className="ml-1.5 font-mono-tabular text-[11px] text-stone-400">
                  {logs.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {(activeTab === 'Upcoming' || activeTab === 'Sent') && (
          <div className="flex items-center gap-1.5 text-xs overflow-x-auto max-w-full pb-1 sm:pb-0">
            <span className="text-stone-500 dark:text-[#8E8780] shrink-0">Channel:</span>
            {(['All', 'WhatsApp', 'SMS', 'Email'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`shrink-0 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${
                  channelFilter === ch
                    ? 'bg-[#6B1D2F] text-white border-[#6B1D2F] dark:bg-[#D9B679] dark:text-[#191716] dark:border-[#D9B679]'
                    : 'bg-white dark:bg-[#171514] border-stone-200 dark:border-[#342F2D] text-stone-600 dark:text-[#B8B1AA]'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: UPCOMING */}
      {activeTab === 'Upcoming' && (
        <div className="space-y-5">
          {/* Birthdays Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cake className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
                  <h2 className="text-sm font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                    Birthdays today
                  </h2>
                </div>
                <ChannelBadge channel="WhatsApp" />
              </div>
              {birthdaysToday.length === 0 ? (
                <div className="mt-4 py-7 px-4 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] text-center">
                  <Cake className="h-6 w-6 mx-auto text-stone-400 mb-2" />
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                    No birthdays today
                  </div>
                  <p className="mt-1 text-xs text-stone-500 dark:text-[#A19B95]">
                    Customers with a birthday today will appear here with 1-click wishes.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-stone-100 dark:divide-[#262321]">
                  {birthdaysToday.map((c) => {
                    const bdayTpl = templates.find((t) => t.category === 'Birthday') || templates[0];
                    const preview = hydrateTemplate(bdayTpl, c);
                    return (
                      <li key={c.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                            {c.name}
                          </div>
                          <div className="text-xs font-mono-tabular text-stone-500">{c.mobile}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleOneClickSendNow(c, 'WhatsApp', 'Birthday', bdayTpl, preview)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white shrink-0"
                        >
                          <Send className="h-3 w-3" />
                          <span>Send Now</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
                  <h2 className="text-sm font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                    Upcoming birthdays
                  </h2>
                </div>
                <span className="text-xs text-stone-500 dark:text-[#A19B95]">Next 7 days</span>
              </div>
              {upcomingBirthdays.length === 0 ? (
                <div className="mt-4 py-7 px-4 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] text-center">
                  <CalendarClock className="h-6 w-6 mx-auto text-stone-400 mb-2" />
                  <div className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                    No birthdays this week
                  </div>
                  <p className="mt-1 text-xs text-stone-500 dark:text-[#A19B95]">
                    Nobody has a birthday in the next 7 days.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-stone-100 dark:divide-[#262321]">
                  {upcomingBirthdays.map((c) => (
                    <li key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-stone-900 dark:text-[#F5F5F4]">
                        {c.name}
                      </span>
                      <span className="text-stone-500">{c.birthday}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Appointment Reminders (if upcoming bookings exist) */}
          {upcomingAppointmentsContext.length > 0 && (
            <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-stone-200 dark:border-[#262321] flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                    Appointment Confirmations ({filteredUpcomingApts.length})
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Upcoming bookings awaiting confirmation or slot reminder.
                  </p>
                </div>
              </div>
              {filteredUpcomingApts.length === 0 ? (
                <div className="p-8 text-center space-y-2.5">
                  <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                    No appointment confirmations queued on the {channelFilter} channel.
                  </p>
                  <button
                    type="button"
                    onClick={() => setChannelFilter('All')}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D]"
                  >
                    Show all channels
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-stone-100 dark:divide-[#262321]">
                  {filteredUpcomingApts.map((apt) => {
                    const matchedClient: Client = clients.find(
                      (c) => c.id === apt.clientId || c.name === apt.clientName
                    ) || {
                      id: apt.clientId || apt.id,
                      name: apt.clientName,
                      mobile: apt.phone,
                      gender: '',
                      birthday: '',
                      whatsapp: 'Not agreed',
                      addedDate: apt.createdAt,
                    };
                    const preview = `Hi ${apt.clientName}, confirming your ${apt.services.join(' + ')} appointment (${apt.code}) on ${apt.whenLabel} with ${apt.stylist}.`;
                    const channel: ChannelType = apt.source === 'Website' ? 'WhatsApp' : 'SMS';

                    return (
                      <li
                        key={apt.id}
                        className="px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-stone-900 dark:text-[#F5F5F4]">
                              {apt.clientName}
                            </span>
                            <ChannelBadge channel={channel} />
                            <span className="text-xs font-mono-tabular text-stone-500">
                              {apt.phone}
                            </span>
                            <span className="text-xs text-stone-500 dark:text-[#A19B95]">
                              · {apt.code} · {apt.whenLabel} ({apt.stylist})
                            </span>
                          </div>
                          <p className="text-xs text-stone-600 dark:text-[#A19B95] line-clamp-1">
                            &ldquo;{preview}&rdquo;
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              openSendComposer(matchedClient, {
                                type: 'Campaign',
                                channel,
                                previewOverride: preview,
                              })
                            }
                            className="p-1.5 rounded-lg border border-stone-200 dark:border-[#342F2D] text-stone-500 hover:text-stone-900"
                            title="Edit message before sending"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleOneClickSendNow(
                                matchedClient,
                                channel,
                                'Campaign',
                                undefined,
                                preview
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white whitespace-nowrap"
                          >
                            <Send className="h-3 w-3" />
                            <span>Send Now</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* We Miss You Queue */}
          <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-stone-200 dark:border-[#262321] flex items-center justify-between">
              <div>
                <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                  We miss you ({filteredWeMissYou.length})
                </h2>
                <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                  Follow-up win-back queue for clients with no visit in 60+ days.
                </p>
              </div>
            </div>

            {filteredWeMissYou.length === 0 ? (
              <div className="p-8 text-center space-y-2.5">
                <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                  No win-back reminders queued on the {channelFilter} channel.
                </p>
                <button
                  type="button"
                  onClick={() => setChannelFilter('All')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D]"
                >
                  Show all channels
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-stone-100 dark:divide-[#262321]">
                {filteredWeMissYou.map(({ client, channel }) => {
                  const clientLogs = logs.filter((l) => l.clientId === client.id);
                  const latestLog = clientLogs[0];
                  const noConsent = client.whatsapp !== 'Agreed';
                  const winBackTpl =
                    templates.find((t) => t.category === 'Win-back') || templates[0];
                  const preview = hydrateTemplate(winBackTpl, client);

                  return (
                    <li
                      key={client.id}
                      className="px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-stone-900 dark:text-[#F5F5F4]">
                            {client.name}
                          </span>
                          <ChannelBadge channel={channel} />
                          <span className="text-xs font-mono-tabular text-stone-500">
                            {client.mobile}
                          </span>
                          <span className="text-xs text-stone-500 dark:text-[#A19B95]">
                            ·{' '}
                            {client.lastVisit === 'No visits yet'
                              ? 'No visits yet'
                              : `Last visit ${client.lastVisit}`}
                          </span>
                          {noConsent && (
                            <span className="text-[11px] font-medium text-amber-700 dark:text-[#FDBA74]">
                              · WhatsApp {client.whatsapp.toLowerCase()}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-600 dark:text-[#A19B95] line-clamp-1">
                          &ldquo;{preview}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {latestLog && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-[#6EE7B7]">
                            <Check className="h-3.5 w-3.5" />
                            <span>Sent {latestLog.sentLabel}</span>
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            openSendComposer(client, {
                              type: 'We miss you',
                              channel,
                              templateId: winBackTpl?.id,
                              previewOverride: preview,
                            })
                          }
                          className="p-1.5 rounded-lg border border-stone-200 dark:border-[#342F2D] text-stone-500 hover:text-stone-900 dark:hover:text-[#F5F5F4]"
                          title="Customize message before sending"
                          aria-label={`Customize message for ${client.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleOneClickSendNow(
                              client,
                              channel,
                              'We miss you',
                              winBackTpl,
                              preview
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors whitespace-nowrap"
                        >
                          <Send className="h-3 w-3" />
                          <span>{latestLog ? 'Send again' : 'Send Now'}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SENT */}
      {activeTab === 'Sent' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] overflow-hidden">
          {filteredLogs.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                No messages sent on {channelFilter === 'All' ? 'any channel' : channelFilter} yet
              </p>
              <p className="text-xs text-stone-500 dark:text-[#A19B95]">
                Send reminders from the Upcoming tab or switch the channel filter.
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                {channelFilter !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setChannelFilter('All')}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D]"
                  >
                    Show all channels
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('Upcoming')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
                >
                  Go to Upcoming queue
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF9F6] dark:bg-[#1D1B1A] border-b border-stone-200 dark:border-[#2B2725] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-[#A19B95]">
                    <th className="py-3 px-4 sm:px-6 whitespace-nowrap">Client</th>
                    <th className="py-3 px-4 whitespace-nowrap">Channel</th>
                    <th className="py-3 px-4 whitespace-nowrap">Context</th>
                    <th className="py-3 px-4 whitespace-nowrap">Message Preview</th>
                    <th className="py-3 px-4 whitespace-nowrap">Sent At</th>
                    <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Sent By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-[#262321]">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1D1B1A]">
                      <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                        <div className="font-medium text-stone-900 dark:text-[#F5F5F4]">
                          {log.clientName}
                        </div>
                        <div className="text-xs font-mono-tabular text-stone-500">{log.mobile}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <ChannelBadge channel={log.channel || 'WhatsApp'} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="text-xs font-medium text-stone-800 dark:text-[#E7E5E4]">
                          {log.type}
                        </div>
                        <div className="text-[11px] text-stone-500">{log.templateName}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-[320px]">
                        <p className="text-xs text-stone-600 dark:text-[#A19B95] truncate">
                          {log.messagePreview}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono-tabular text-stone-500 dark:text-[#A19B95]">
                        {log.sentAt}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap text-xs text-stone-700 dark:text-[#D5CEC7]">
                        {log.sentBy}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SCHEDULED / AUTOMATED */}
      {activeTab === 'Scheduled / Automated' && (
        <div className="space-y-5">
          {/* Automated Rules */}
          <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                Automated Reminder Triggers
              </h2>
              <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-0.5">
                Scheduled outreach rules queued automatically from client visits and birthdays.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  title: 'Appointment Confirmation',
                  timing: '2 hours before slot',
                  channel: 'WhatsApp' as ChannelType,
                  template: 'Confirmation + stylist details',
                },
                {
                  title: 'Birthday Privilege Digest',
                  timing: 'Daily at 09:00 AM',
                  channel: 'WhatsApp' as ChannelType,
                  template: templates.find((t) => t.category === 'Birthday')?.name || 'Birthday Privilege',
                },
                {
                  title: '60-Day Win-back Follow-up',
                  timing: '60 days after last visit',
                  channel: 'SMS' as ChannelType,
                  template: templates.find((t) => t.category === 'Win-back')?.name || 'We Miss You — 60 Days',
                },
              ].map((rule) => (
                <div
                  key={rule.title}
                  className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200 dark:border-[#2B2725] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <ChannelBadge channel={rule.channel} />
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-[#6EE7B7]">
                      <Clock className="h-3 w-3" />
                      <span>Active</span>
                    </span>
                  </div>
                  <div className="text-sm font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                    {rule.title}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-[#A19B95]">
                    Trigger: {rule.timing}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-[#8E8780] truncate">
                    Template: {rule.template}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Campaigns */}
          {campaigns.length === 0 ? (
            <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-10 text-center space-y-3">
              <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
                No broadcast campaigns created yet
              </p>
              <button
                type="button"
                onClick={() => setNewCmpOpen(true)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
              >
                + New campaign
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((cmp) => (
                <div
                  key={cmp.id}
                  className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                          {cmp.title}
                        </h3>
                        <ChannelBadge channel="WhatsApp" />
                      </div>
                      <p className="text-xs text-stone-500 dark:text-[#A19B95] mt-1">
                        {cmp.audience}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                        cmp.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]'
                          : 'bg-stone-100 text-stone-600 border-stone-200 dark:bg-[#24211F] dark:text-[#A8A29E] dark:border-[#36312E]'
                      }`}
                    >
                      {cmp.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-[#262321] text-xs text-stone-500 dark:text-[#A19B95] tabular-nums">
                    <span>
                      {cmp.sentCount} / {cmp.recipientCount} sent
                    </span>
                    <span>Created {cmp.createdAt}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: TEMPLATES */}
      {activeTab === 'Templates' && (
        templates.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-10 text-center space-y-3">
            <p className="text-sm font-medium text-stone-900 dark:text-[#F5F5F4]">
              No reminder templates saved yet
            </p>
            <button
              type="button"
              onClick={() => setNewTplOpen(true)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
            >
              + New template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#292524] p-4 sm:p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-display font-semibold text-stone-900 dark:text-[#F5F5F4]">
                    {tpl.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded-md text-xs bg-stone-100 dark:bg-[#23201E] text-stone-600 dark:text-[#A19B95]">
                    {tpl.category}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-stone-700 dark:text-[#D5CEC7] p-3.5 rounded-lg bg-[#FAF9F6] dark:bg-[#1D1B1A] border border-stone-200/80 dark:border-[#2B2725]">
                  {tpl.body}
                </p>
                <div className="text-[11px] text-stone-400">Updated {tpl.updatedAt}</div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Compose & Log Modal */}
      {sendTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] shadow-2xl overflow-hidden">
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-stone-200 dark:border-[#262321] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <MessageSquare className="h-4 w-4 text-emerald-700 shrink-0" />
                <h2 className="text-base font-display font-semibold text-stone-900 dark:text-[#F5F5F4] truncate">
                  Send reminder · {sendTarget.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSendTarget(null)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs">
              {sendTarget.whatsapp !== 'Agreed' && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-[#2D1F12] border border-amber-200 dark:border-[#4F351D] text-amber-800 dark:text-[#FDBA74] flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Consent warning: {sendTarget.name} has status &ldquo;{sendTarget.whatsapp}&rdquo;. Verify verbal opt-in before sending promotional messages.
                  </span>
                </div>
              )}

              <div>
                <label className="block font-medium text-stone-600 dark:text-[#A19B95] mb-1.5">
                  Channel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['WhatsApp', 'SMS', 'Email'] as ChannelType[]).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setSelectedChannel(ch)}
                      className={`py-2 rounded-lg border font-medium transition-colors ${
                        selectedChannel === ch
                          ? 'bg-[#6B1D2F] text-white border-[#6B1D2F]'
                          : 'bg-[#FAF9F6] dark:bg-[#1D1B1A] border-stone-200 dark:border-[#342F2D]'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Template
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => {
                    setSelectedTemplateId(e.target.value);
                    const t = templates.find((item) => item.id === e.target.value);
                    if (t) {
                      setCustomMessage(hydrateTemplate(t, sendTarget));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-stone-600 dark:text-[#A19B95] mb-1">
                  Message preview ({sendTarget.mobile})
                </label>
                <textarea
                  rows={4}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full p-3 rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A] text-sm"
                />
              </div>
            </div>

            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-t border-stone-200 dark:border-[#262321] bg-[#FAF9F6] dark:bg-[#1D1B1A] flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSendTarget(null)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border border-stone-200 dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSend}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send &amp; log message</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Template Modal */}
      {newTplOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tplName.trim() || !tplBody.trim()) return;
              onSaveTemplate({ name: tplName.trim(), category: tplCat, body: tplBody.trim() });
              setNewTplOpen(false);
              setTplName('');
              setTplBody('');
            }}
            className="w-[95vw] sm:w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-2xl"
          >
            <h2 className="text-base font-display font-semibold">New WhatsApp template</h2>
            <input
              type="text"
              required
              placeholder="Template name"
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            />
            <select
              value={tplCat}
              onChange={(e) => setTplCat(e.target.value as ReminderTemplate['category'])}
              className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            >
              <option value="Offer">Offer</option>
              <option value="Win-back">Win-back</option>
              <option value="Birthday">Birthday</option>
              <option value="Confirmation">Confirmation</option>
            </select>
            <textarea
              rows={4}
              required
              placeholder="Use {{client_name}} and {{last_visit}}"
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              className="w-full p-3 text-sm rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewTplOpen(false)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs border border-stone-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
              >
                Save template
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Campaign Modal */}
      {newCmpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cmpTitle.trim()) return;
              onCreateCampaign({
                title: cmpTitle.trim(),
                audience: cmpAudience,
                templateId: templates[0]?.id || '',
                recipientCount: clients.filter((c) => c.whatsapp === 'Agreed').length,
                sentCount: 0,
                status: 'Draft',
              });
              setNewCmpOpen(false);
              setCmpTitle('');
            }}
            className="w-[95vw] sm:w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171514] border border-stone-200 dark:border-[#2C2826] p-4 sm:p-6 space-y-4 shadow-2xl"
          >
            <h2 className="text-base font-display font-semibold">New reminder campaign</h2>
            <input
              type="text"
              required
              placeholder="Campaign title"
              value={cmpTitle}
              onChange={(e) => setCmpTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            />
            <input
              type="text"
              value={cmpAudience}
              onChange={(e) => setCmpAudience(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#342F2D] bg-[#FAF9F6] dark:bg-[#1D1B1A]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewCmpOpen(false)}
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs border border-stone-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
              >
                Create campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
