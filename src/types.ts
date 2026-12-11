export type RouteId =
  | 'dashboard'
  | 'shortcuts'
  | 'appointments'
  | 'clients'
  | 'reminders'
  | 'services'
  | 'staff'
  | 'billing'
  | 'inventory'
  | 'users'
  | 'roles'
  | 'audit'
  | 'profile'
  | 'salon-setup'
  | 'website'
  | 'settings';

export type AppointmentStatus =
  | 'Requested'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'No-show'
  | 'Expired';

export type AppointmentSource = 'Website' | 'Walk-in' | 'Phone' | 'Instagram';

export interface Appointment {
  id: string;
  code: string;
  whenLabel: string;
  dateISO: string;
  time24: string;
  clientName: string;
  clientId?: string;
  isFirstVisit: boolean;
  phone: string;
  age?: number | null;
  category: string;
  stylist: string;
  services: string[];
  status: AppointmentStatus;
  source: AppointmentSource;
  notes: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  estimatedTotal: number;
  durationMin: number;
}

export type WhatsAppConsent = 'Agreed' | 'Not agreed' | 'No messages';
export type ClientGender = string;

export interface Client {
  id: string;
  name: string;
  mobile: string;
  gender: ClientGender;
  birthday: string;
  whatsapp: WhatsAppConsent;
  addedDate: string;
  lastVisit?: string;
  notes?: string;
}

export interface ReminderTemplate {
  id: string;
  name: string;
  category: 'Birthday' | 'Win-back' | 'Offer' | 'Confirmation';
  body: string;
  updatedAt: string;
}

export interface ReminderCampaign {
  id: string;
  title: string;
  audience: string;
  templateId: string;
  recipientCount: number;
  sentCount: number;
  status: 'Draft' | 'Active' | 'Completed';
  createdAt: string;
}

export interface ReminderLog {
  id: string;
  clientId: string;
  clientName: string;
  mobile: string;
  type: 'Birthday' | 'We miss you' | 'Campaign';
  templateName: string;
  messagePreview: string;
  sentAt: string;
  sentLabel: string;
  sentBy: string;
  channel?: 'WhatsApp' | 'SMS' | 'Email';
}

export interface SalonService {
  id: string;
  name: string;
  category: string;
  price: number;
  durationMin: number;
  doneBy: string[];
  incentive: string;
  onWebsite: boolean;
  isNew?: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface StaffMember {
  id: string;
  name: string;
  roleTitle: string;
  avatarUrl: string;
  linkedUserId: string;
  linkedUserName: string;
  hours: string;
  offDay: string;
  leave: string;
  baseSalary: number;
  serviceIncentivePct: number;
  productIncentivePct: number;
  showOnWebsite?: boolean;
  phone?: string;
}

export type RoleName = 'Administrator' | 'Manager' | 'Staff' | 'Reception' | string;

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  status: 'Active' | 'Inactive' | 'Invited';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  linkedStaffName?: string;
  joinedRelative?: string;
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  membersCount: number;
  permissionsCount: number;
  isSystem?: boolean;
  colorHex: string;
  permissions: string[];
}

export interface BillLineItem {
  id: string;
  type: 'service' | 'product';
  name: string;
  staffName: string;
  qty: number;
  unitPrice: number;
}

export interface BillRecord {
  id: string;
  billNo: string;
  dateLabel: string;
  dateISO: string;
  clientName: string;
  mobile: string;
  paidBy: string;
  total: number;
  status: 'Paid' | 'Pending' | 'Partial' | 'Refunded';
  appointmentId?: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  items?: BillLineItem[];
  discountPct?: number;
  discountAmount?: number;
  subtotal?: number;
  gstAmount?: number;
  gstApplied?: boolean;
  gstin?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  inStock: number;
  unit: string;
  alertAt: number;
  sellingPrice: number | null;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface StockHistoryEntry {
  id: string;
  productId: string;
  productName: string;
  type: 'Stock in' | 'Adjust' | 'Products used' | 'Retail sale';
  delta: number;
  unit: string;
  staffOrNote: string;
  createdAt: string;
  createdBy: string;
}

export interface AuditLogEntry {
  id: string;
  time: string;
  action: string;
  category: 'login' | 'create' | 'other' | 'update' | 'logout';
  actor: string;
  actorUserId?: string;
  targetType: string;
  target: string;
  result: 'success' | 'failure';
  summary: string;
}

export interface SalonSetupConfig {
  businessName: string;
  genderOptions: string[];
  jobTitles: string[];
  reportingYear: 'Financial year (April – March)' | 'Calendar year (January – December)';
  chargeGst: boolean;
  gstin: string;
  invoiceAddress: string;
  billNumberFormat: string;
  maxStaffDiscountPct: number;
  paymentModes: string[];
  productCategories: string[];
  units: string[];
  slotStepMin: 15 | 30;
  bookUpToDays: number;
  minNoticeMin: number;
  holdWebsiteRequestsMin: number;
  onlineBookingEnabled: boolean;
  businessHours?: {
    open: string;
    close: string;
    closedDay: string;
  };
}

export interface WebsiteGalleryItem {
  id: string;
  title: string;
  doneBy: string;
  accentTone: string;
  imageUrl?: string;
}

export interface WebsiteBrandItem {
  id: string;
  name: string;
}

export interface WebsiteTestimonialItem {
  id: string;
  customerName: string;
  service: string;
  quote: string;
}

export interface WebsiteConfig {
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2Italic: string;
    subtitle: string;
    buttonText: string;
  };
  about: {
    show: boolean;
    heading: string;
    story: string;
  };
  gallery: {
    showPage: boolean;
    items: WebsiteGalleryItem[];
  };
  brands: {
    showOnHome: boolean;
    items: WebsiteBrandItem[];
  };
  testimonials: {
    showOnHome: boolean;
    items: WebsiteTestimonialItem[];
  };
  contact: {
    address: string;
    phone: string;
    whatsapp: string;
    mapsLink: string;
    instagramLink: string;
    facebookLink: string;
    latitude: string;
    longitude: string;
  };
  openingHours: {
    days: { day: string; open: string; close: string; closed: boolean }[];
    closedDates: string[];
  };
  announcement: {
    show: boolean;
    text: string;
    link: string;
    endDate: string;
  };
  seo: {
    homeTitle: string;
    homeDesc: string;
    servicesTitle: string;
    servicesDesc: string;
    teamTitle: string;
    teamDesc: string;
    galleryTitle: string;
    galleryDesc: string;
    contactTitle: string;
    contactDesc: string;
    bookTitle: string;
    bookDesc: string;
  };
  sections: {
    services: boolean;
    brands: boolean;
    about: boolean;
    team: boolean;
    testimonials: boolean;
    gallery: boolean;
    visitUs: boolean;
  };
}

export interface ShortcutDefinition {
  id: string;
  label: string;
  keys: string[];
  section: 'General' | 'Go to';
  route?: RouteId;
  actionId?: 'help' | 'toggle-sidebar' | 'toggle-theme';
}

export interface AppSettings {
  themeMode: 'light' | 'dark' | 'system';
  dateFormat: 'relative' | 'exact';
  defaultPageSize: 10 | 25 | 50;
  toastNotifications: boolean;
  desktopNotifications: boolean;
  notificationSound: boolean;
  eventWebsiteRequest: boolean;
  eventLowStock: boolean;
  eventBirthdays: boolean;
  eventBillRefund: boolean;
  defaultLandingRoute: RouteId;
  sessionTimeoutMin: number;
}
