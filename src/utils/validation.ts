import type { Language, Notice, NoticeCategory } from '../types/models';

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_ADMISSION_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_ADMIN_ASSET_BYTES = 10 * 1024 * 1024; // 10 MB

export function sanitizeSlugSegment(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function buildResultLookupKey(params: {
  academicYear: string;
  className: string;
  examName: string;
  identifier: string;
}): string {
  const year = sanitizeSlugSegment(params.academicYear);
  const cls = sanitizeSlugSegment(params.className);
  const exam = sanitizeSlugSegment(params.examName);
  const id = sanitizeSlugSegment(params.identifier);
  return `${year}_${cls}_${exam}_${id}`.slice(0, 128);
}

export function generateTrackingNumber(year: number | string, suffix?: string): string {
  const cleanYear = String(year).replace(/[^0-9]/g, '').slice(0, 4) || '2026';
  const cleanSuffix = (suffix ?? Math.random().toString(36).slice(2, 8))
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .padEnd(6, '0')
    .slice(0, 6);
  return `KASC-${cleanYear}-${cleanSuffix}`;
}

export function isValidIdFormat(value: string): boolean {
  return typeof value === 'string' && value.length >= 1 && value.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(value);
}

export function sanitizeUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  return '';
}

export function truncateToMax(value: string | undefined | null, maxLen: number): string {
  if (!value) return '';
  return value.trim().slice(0, maxLen);
}

export function validateUploadFile(
  file: { type: string; size: number; name: string },
  allowedMimeTypes: readonly string[],
  maxBytes: number,
): { valid: boolean; reason?: 'type' | 'size' } {
  if (!allowedMimeTypes.includes(file.type)) {
    return { valid: false, reason: 'type' };
  }
  if (file.size <= 0 || file.size > maxBytes) {
    return { valid: false, reason: 'size' };
  }
  return { valid: true };
}

export interface AdmissionValidationInput {
  applicantNameEn: string;
  dateOfBirth: string;
  gender: string;
  targetClass: string;
  academicGroup: string;
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  guardianEmail?: string;
  address: string;
}

export function validateAdmissionInput(input: AdmissionValidationInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.applicantNameEn.trim().length < 2) errors.applicantNameEn = 'required_name';
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(input.dateOfBirth.trim())) errors.dateOfBirth = 'invalid_dob';
  if (!['male', 'female', 'other'].includes(input.gender)) errors.gender = 'required_gender';
  if (input.targetClass.trim().length < 1) errors.targetClass = 'required_class';
  if (!['general', 'science', 'humanities', 'business_studies'].includes(input.academicGroup)) {
    errors.academicGroup = 'required_group';
  }
  if (input.guardianName.trim().length < 2) errors.guardianName = 'required_guardian';
  if (input.guardianRelation.trim().length < 2) errors.guardianRelation = 'required_relation';
  if (!/^[+0-9\s()-]{6,30}$/.test(input.guardianPhone.trim())) errors.guardianPhone = 'invalid_phone';
  if (input.guardianEmail && input.guardianEmail.trim().length > 0) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.guardianEmail.trim())) {
      errors.guardianEmail = 'invalid_email';
    }
  }
  if (input.address.trim().length < 4) errors.address = 'required_address';
  return errors;
}

export interface ContactValidationInput {
  senderName: string;
  senderEmail: string;
  subject: string;
  messageBody: string;
}

export function validateContactInput(input: ContactValidationInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.senderName.trim().length < 2) errors.senderName = 'required_name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.senderEmail.trim())) errors.senderEmail = 'invalid_email';
  if (input.subject.trim().length < 2) errors.subject = 'required_subject';
  if (input.messageBody.trim().length < 5) errors.messageBody = 'required_message';
  return errors;
}

export function filterNotices(
  notices: Notice[],
  queryText: string,
  category: NoticeCategory | 'all',
): Notice[] {
  const q = queryText.trim().toLowerCase();
  return notices
    .filter((n) => (category === 'all' ? true : n.category === category))
    .filter((n) => {
      if (!q) return true;
      return (
        n.titleEn.toLowerCase().includes(q) ||
        n.titleBn.toLowerCase().includes(q) ||
        n.descriptionEn.toLowerCase().includes(q) ||
        n.descriptionBn.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
}

export function formatBilingualDate(isoDate: string, lang: Language): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(parsed);
}
