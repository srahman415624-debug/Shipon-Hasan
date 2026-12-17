export type Language = 'en' | 'bn';

export type NoticeCategory = 'general' | 'academic' | 'exam' | 'admission' | 'event' | 'urgent';
export type ApplicationStatus = 'pending' | 'under_review' | 'approved' | 'rejected';
export type ResultStatus = 'pass' | 'fail' | 'withheld';
export type DocumentType = 'syllabus' | 'calendar' | 'prospectus' | 'form';
export type GalleryCategory = 'campus' | 'academic' | 'cultural' | 'sports' | 'ceremony';
export type MessageStatus = 'unread' | 'read' | 'replied';

export interface AdminUser {
  id?: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'admin' | 'editor';
  addedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Notice {
  id: string;
  titleEn: string;
  titleBn: string;
  category: NoticeCategory;
  descriptionEn: string;
  descriptionBn: string;
  publishedDate: string;
  attachmentUrl?: string;
  attachmentName?: string;
  isPublished: boolean;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Teacher {
  id: string;
  nameEn: string;
  nameBn: string;
  designationEn: string;
  designationBn: string;
  departmentEn: string;
  departmentBn: string;
  qualificationEn?: string;
  qualificationBn?: string;
  photoUrl?: string;
  officeEmail?: string;
  displayOrder: number;
  isLeadership: boolean;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentRecord {
  id: string;
  studentIdCode: string;
  rollNumber: string;
  nameEn: string;
  nameBn: string;
  className: string;
  section?: string;
  academicYear: string;
  guardianName: string;
  guardianPhone: string;
  address?: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdmissionApplication {
  id: string;
  trackingNumber: string;
  applicantNameEn: string;
  applicantNameBn?: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  targetClass: string;
  academicGroup: 'general' | 'science' | 'humanities' | 'business_studies';
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  guardianEmail?: string;
  address: string;
  previousSchool?: string;
  documentUrl?: string;
  documentName?: string;
  status: ApplicationStatus;
  adminRemarks?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ApplicationTracking {
  trackingNumber: string;
  targetClass: string;
  status: ApplicationStatus;
  adminRemarks?: string;
  updatedAt?: unknown;
}

export interface ExamResult {
  id: string;
  studentIdCode: string;
  rollNumber: string;
  studentNameEn: string;
  studentNameBn?: string;
  examName: string;
  className: string;
  academicYear: string;
  gpa: string;
  grade: string;
  status: ResultStatus;
  subjectsSummary?: string;
  remarks?: string;
  isPublished: boolean;
  lookupKey: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicResultLookup {
  rollNumber: string;
  studentIdCode: string;
  studentDisplayName: string;
  examName: string;
  className: string;
  academicYear: string;
  gpa: string;
  grade: string;
  status: ResultStatus;
  subjectsSummary?: string;
  remarks?: string;
  isPublished: boolean;
  updatedAt?: unknown;
}

export interface ClassRoutine {
  id: string;
  titleEn: string;
  titleBn: string;
  className: string;
  section?: string;
  academicYear: string;
  scheduleTextEn?: string;
  scheduleTextBn?: string;
  pdfUrl?: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  mediaType: 'photo' | 'video';
  titleEn: string;
  titleBn: string;
  captionEn?: string;
  captionBn?: string;
  category: GalleryCategory;
  mediaUrl: string;
  thumbnailUrl?: string;
  eventDate?: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AcademicDocument {
  id: string;
  docType: DocumentType;
  titleEn: string;
  titleBn: string;
  className?: string;
  academicYear: string;
  descriptionEn?: string;
  descriptionBn?: string;
  fileUrl: string;
  fileName?: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  subject: string;
  messageBody: string;
  status: MessageStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSetting {
  settingKey: string;
  titleEn?: string;
  titleBn?: string;
  subtitleEn?: string;
  subtitleBn?: string;
  bodyEn?: string;
  bodyBn?: string;
  eiin?: string;
  establishedYear?: string;
  addressEn?: string;
  addressBn?: string;
  phone?: string;
  email?: string;
  officeHoursEn?: string;
  officeHoursBn?: string;
  principalNameEn?: string;
  principalNameBn?: string;
  principalPhotoUrl?: string;
  heroImageUrl?: string;
  statStudents?: string;
  statTeachers?: string;
  statDepartments?: string;
  statPassRate?: string;
  statsVerified?: boolean;
  updatedBy: string;
  updatedAt?: unknown;
}
