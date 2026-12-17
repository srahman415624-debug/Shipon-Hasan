import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './config';
import type {
  AcademicDocument,
  AdminUser,
  AdmissionApplication,
  ApplicationStatus,
  ApplicationTracking,
  ClassRoutine,
  ContactMessage,
  ExamResult,
  GalleryItem,
  MessageStatus,
  Notice,
  PublicResultLookup,
  SiteSetting,
  StudentRecord,
  Teacher,
} from '../types/models';
import {
  buildResultLookupKey,
  generateTrackingNumber,
  isValidIdFormat,
  sanitizeUrl,
  truncateToMax,
} from '../utils/validation';

// --- Storage Uploads ---
export async function uploadAssetToStorage(
  folderPath: string,
  file: File,
): Promise<{ url: string; fileName: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  const objectRef = ref(storage, `${folderPath}/${Date.now()}_${safeName}`);
  await uploadBytes(objectRef, file, { contentType: file.type });
  const url = await getDownloadURL(objectRef);
  return { url, fileName: safeName };
}

// --- Public Reads ---
export async function fetchSiteSettings(): Promise<Record<string, SiteSetting>> {
  const path = 'siteSettings';
  try {
    const snap = await getDocs(query(collection(db, path), limit(25)));
    const map: Record<string, SiteSetting> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data() as SiteSetting;
      map[docSnap.id] = { ...data, settingKey: docSnap.id };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicNotices(maxCount = 50): Promise<Notice[]> {
  const path = 'notices';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('isPublished', '==', true), limit(maxCount)),
    );
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<Notice, 'id'>), id: d.id }))
      .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchNoticeById(noticeId: string): Promise<Notice | null> {
  if (!isValidIdFormat(noticeId)) return null;
  const path = `notices/${noticeId}`;
  try {
    const snap = await getDoc(doc(db, 'notices', noticeId));
    if (!snap.exists()) return null;
    return { ...(snap.data() as Omit<Notice, 'id'>), id: snap.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublicTeachers(): Promise<Teacher[]> {
  const path = 'teachers';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('isActive', '==', true), limit(100)),
    );
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<Teacher, 'id'>), id: d.id }))
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicRoutines(): Promise<ClassRoutine[]> {
  const path = 'routines';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('isPublished', '==', true), limit(60)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ClassRoutine, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicGalleries(): Promise<GalleryItem[]> {
  const path = 'galleries';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('isPublished', '==', true), limit(80)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as Omit<GalleryItem, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicDocuments(): Promise<AcademicDocument[]> {
  const path = 'documents';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('isPublished', '==', true), limit(80)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as Omit<AcademicDocument, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function lookupApplicationStatus(
  trackingNumber: string,
): Promise<ApplicationTracking | null> {
  const normalized = trackingNumber.trim().toUpperCase();
  if (!isValidIdFormat(normalized)) return null;
  const path = `applicationTracking/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'applicationTracking', normalized));
    if (!snap.exists()) return null;
    return snap.data() as ApplicationTracking;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function lookupPublishedExamResult(params: {
  academicYear: string;
  className: string;
  examName: string;
  identifier: string;
}): Promise<PublicResultLookup | null> {
  const lookupKey = buildResultLookupKey(params);
  if (!isValidIdFormat(lookupKey)) return null;
  const path = `resultLookup/${lookupKey}`;
  try {
    const snap = await getDoc(doc(db, 'resultLookup', lookupKey));
    if (!snap.exists()) return null;
    return snap.data() as PublicResultLookup;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// --- Public Submissions ---
export async function submitAdmissionApplication(payload: {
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
}): Promise<string> {
  const appRef = doc(collection(db, 'admissionApplications'));
  const trackingNumber = generateTrackingNumber(new Date().getFullYear());
  const trackingRef = doc(db, 'applicationTracking', trackingNumber);
  const path = `admissionApplications/${appRef.id}`;

  const docData: Record<string, unknown> = {
    trackingNumber,
    applicantNameEn: truncateToMax(payload.applicantNameEn, 160),
    dateOfBirth: truncateToMax(payload.dateOfBirth, 10),
    gender: payload.gender,
    targetClass: truncateToMax(payload.targetClass, 60),
    academicGroup: payload.academicGroup,
    guardianName: truncateToMax(payload.guardianName, 160),
    guardianRelation: truncateToMax(payload.guardianRelation, 60),
    guardianPhone: truncateToMax(payload.guardianPhone, 30),
    address: truncateToMax(payload.address, 400),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.applicantNameBn?.trim()) {
    docData.applicantNameBn = truncateToMax(payload.applicantNameBn, 160);
  }
  if (payload.guardianEmail?.trim()) {
    docData.guardianEmail = truncateToMax(payload.guardianEmail, 160);
  }
  if (payload.previousSchool?.trim()) {
    docData.previousSchool = truncateToMax(payload.previousSchool, 200);
  }
  const safeDocUrl = sanitizeUrl(payload.documentUrl);
  if (safeDocUrl && safeDocUrl.startsWith('https://')) {
    docData.documentUrl = truncateToMax(safeDocUrl, 1000);
    if (payload.documentName?.trim()) {
      docData.documentName = truncateToMax(payload.documentName, 200);
    }
  }

  const trackingData = {
    trackingNumber,
    targetClass: truncateToMax(payload.targetClass, 60),
    status: 'pending',
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(appRef, docData);
    batch.set(trackingRef, trackingData);
    await batch.commit();
    return trackingNumber;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitContactMessage(payload: {
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  subject: string;
  messageBody: string;
}): Promise<string> {
  const msgRef = doc(collection(db, 'messages'));
  const path = `messages/${msgRef.id}`;
  const docData: Record<string, unknown> = {
    senderName: truncateToMax(payload.senderName, 140),
    senderEmail: truncateToMax(payload.senderEmail, 160),
    subject: truncateToMax(payload.subject, 200),
    messageBody: truncateToMax(payload.messageBody, 3000),
    status: 'unread',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (payload.senderPhone?.trim()) {
    docData.senderPhone = truncateToMax(payload.senderPhone, 30);
  }

  try {
    await setDoc(msgRef, docData);
    return msgRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Admin Verification & Dashboard Reads ---
export async function checkIsAdmin(uid: string, email?: string | null): Promise<boolean> {
  if ((email ?? '').trim().toLowerCase() === 'shiponhasan857@gmail.com') return true;
  if (!isValidIdFormat(uid)) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAdminCollection<T>(
  collectionName: string,
  maxCount = 100,
): Promise<Array<T & { id: string }>> {
  try {
    const snap = await getDocs(query(collection(db, collectionName), limit(maxCount)));
    return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

// --- Admin CRUD Mutations ---
export async function saveNotice(
  notice: Omit<Notice, 'id' | 'authorUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const uid = auth.currentUser?.uid ?? '';
  const targetRef = existingId ? doc(db, 'notices', existingId) : doc(collection(db, 'notices'));
  const path = `notices/${targetRef.id}`;

  const safeAttachment = sanitizeUrl(notice.attachmentUrl);
  const basePayload: Record<string, unknown> = {
    titleEn: truncateToMax(notice.titleEn, 240),
    titleBn: truncateToMax(notice.titleBn, 240),
    category: notice.category,
    descriptionEn: truncateToMax(notice.descriptionEn, 8000),
    descriptionBn: truncateToMax(notice.descriptionBn, 8000),
    publishedDate: truncateToMax(notice.publishedDate, 10),
    attachmentUrl: safeAttachment.startsWith('https://') ? safeAttachment : '',
    attachmentName: truncateToMax(notice.attachmentName, 200),
    isPublished: notice.isPublished,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(targetRef, basePayload);
    } else {
      await setDoc(targetRef, {
        ...basePayload,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return targetRef.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteCollectionDocument(collectionName: string, id: string): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTeacher(
  teacher: Omit<Teacher, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const targetRef = existingId ? doc(db, 'teachers', existingId) : doc(collection(db, 'teachers'));
  const path = `teachers/${targetRef.id}`;
  const basePayload: Record<string, unknown> = {
    nameEn: truncateToMax(teacher.nameEn, 160),
    nameBn: truncateToMax(teacher.nameBn, 160),
    designationEn: truncateToMax(teacher.designationEn, 160),
    designationBn: truncateToMax(teacher.designationBn, 160),
    departmentEn: truncateToMax(teacher.departmentEn, 160),
    departmentBn: truncateToMax(teacher.departmentBn, 160),
    qualificationEn: truncateToMax(teacher.qualificationEn, 300),
    qualificationBn: truncateToMax(teacher.qualificationBn, 300),
    photoUrl: sanitizeUrl(teacher.photoUrl),
    officeEmail: truncateToMax(teacher.officeEmail, 160),
    displayOrder: Number(teacher.displayOrder) || 1,
    isLeadership: Boolean(teacher.isLeadership),
    isActive: Boolean(teacher.isActive),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(targetRef, basePayload);
    } else {
      await setDoc(targetRef, { ...basePayload, createdAt: serverTimestamp() });
    }
    return targetRef.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updateAdmissionStatus(
  applicationId: string,
  trackingNumber: string,
  status: ApplicationStatus,
  adminRemarks: string,
): Promise<void> {
  const path = `admissionApplications/${applicationId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'admissionApplications', applicationId), {
      status,
      adminRemarks: truncateToMax(adminRemarks, 600),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'applicationTracking', trackingNumber), {
      status,
      adminRemarks: truncateToMax(adminRemarks, 600),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveExamResult(
  result: Omit<ExamResult, 'id' | 'lookupKey' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const targetRef = existingId ? doc(db, 'results', existingId) : doc(collection(db, 'results'));
  const path = `results/${targetRef.id}`;
  const rollLookupKey = buildResultLookupKey({
    academicYear: result.academicYear,
    className: result.className,
    examName: result.examName,
    identifier: result.rollNumber,
  });
  const studentIdLookupKey = buildResultLookupKey({
    academicYear: result.academicYear,
    className: result.className,
    examName: result.examName,
    identifier: result.studentIdCode,
  });

  const masterPayload: Record<string, unknown> = {
    studentIdCode: truncateToMax(result.studentIdCode, 40),
    rollNumber: truncateToMax(result.rollNumber, 30),
    studentNameEn: truncateToMax(result.studentNameEn, 160),
    studentNameBn: truncateToMax(result.studentNameBn, 160),
    examName: truncateToMax(result.examName, 120),
    className: truncateToMax(result.className, 60),
    academicYear: truncateToMax(result.academicYear, 20),
    gpa: truncateToMax(result.gpa, 20),
    grade: truncateToMax(result.grade, 20),
    status: result.status,
    subjectsSummary: truncateToMax(result.subjectsSummary, 2000),
    remarks: truncateToMax(result.remarks, 500),
    isPublished: Boolean(result.isPublished),
    lookupKey: rollLookupKey,
    updatedAt: serverTimestamp(),
  };

  const publicLookupPayload: Record<string, unknown> = {
    rollNumber: truncateToMax(result.rollNumber, 30),
    studentIdCode: truncateToMax(result.studentIdCode, 40),
    studentDisplayName: truncateToMax(result.studentNameEn, 160),
    examName: truncateToMax(result.examName, 120),
    className: truncateToMax(result.className, 60),
    academicYear: truncateToMax(result.academicYear, 20),
    gpa: truncateToMax(result.gpa, 20),
    grade: truncateToMax(result.grade, 20),
    status: result.status,
    subjectsSummary: truncateToMax(result.subjectsSummary, 2000),
    remarks: truncateToMax(result.remarks, 500),
    isPublished: Boolean(result.isPublished),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    if (existingId) {
      batch.update(targetRef, masterPayload);
    } else {
      batch.set(targetRef, { ...masterPayload, createdAt: serverTimestamp() });
    }
    batch.set(doc(db, 'resultLookup', rollLookupKey), publicLookupPayload);
    if (studentIdLookupKey !== rollLookupKey) {
      batch.set(doc(db, 'resultLookup', studentIdLookupKey), publicLookupPayload);
    }
    await batch.commit();
    return targetRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteExamResult(result: ExamResult): Promise<void> {
  const path = `results/${result.id}`;
  const rollLookupKey = buildResultLookupKey({
    academicYear: result.academicYear,
    className: result.className,
    examName: result.examName,
    identifier: result.rollNumber,
  });
  const studentIdLookupKey = buildResultLookupKey({
    academicYear: result.academicYear,
    className: result.className,
    examName: result.examName,
    identifier: result.studentIdCode,
  });
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'results', result.id));
    if (isValidIdFormat(rollLookupKey)) {
      batch.delete(doc(db, 'resultLookup', rollLookupKey));
    }
    if (isValidIdFormat(studentIdLookupKey) && studentIdLookupKey !== rollLookupKey) {
      batch.delete(doc(db, 'resultLookup', studentIdLookupKey));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveClassRoutine(
  routine: Omit<ClassRoutine, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const targetRef = existingId ? doc(db, 'routines', existingId) : doc(collection(db, 'routines'));
  const path = `routines/${targetRef.id}`;
  const safePdf = sanitizeUrl(routine.pdfUrl);
  const basePayload: Record<string, unknown> = {
    titleEn: truncateToMax(routine.titleEn, 200),
    titleBn: truncateToMax(routine.titleBn, 200),
    className: truncateToMax(routine.className, 60),
    section: truncateToMax(routine.section, 40),
    academicYear: truncateToMax(routine.academicYear, 20),
    scheduleTextEn: truncateToMax(routine.scheduleTextEn, 6000),
    scheduleTextBn: truncateToMax(routine.scheduleTextBn, 6000),
    pdfUrl: safePdf.startsWith('https://') ? safePdf : '',
    isPublished: Boolean(routine.isPublished),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(targetRef, basePayload);
    } else {
      await setDoc(targetRef, { ...basePayload, createdAt: serverTimestamp() });
    }
    return targetRef.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveGalleryItem(
  item: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const targetRef = existingId ? doc(db, 'galleries', existingId) : doc(collection(db, 'galleries'));
  const path = `galleries/${targetRef.id}`;
  const basePayload: Record<string, unknown> = {
    mediaType: item.mediaType,
    titleEn: truncateToMax(item.titleEn, 200),
    titleBn: truncateToMax(item.titleBn, 200),
    captionEn: truncateToMax(item.captionEn, 800),
    captionBn: truncateToMax(item.captionBn, 800),
    category: item.category,
    mediaUrl: sanitizeUrl(item.mediaUrl),
    thumbnailUrl: sanitizeUrl(item.thumbnailUrl),
    eventDate: truncateToMax(item.eventDate, 20),
    isPublished: Boolean(item.isPublished),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(targetRef, basePayload);
    } else {
      await setDoc(targetRef, { ...basePayload, createdAt: serverTimestamp() });
    }
    return targetRef.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveAcademicDocument(
  docItem: Omit<AcademicDocument, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const targetRef = existingId ? doc(db, 'documents', existingId) : doc(collection(db, 'documents'));
  const path = `documents/${targetRef.id}`;
  const basePayload: Record<string, unknown> = {
    docType: docItem.docType,
    titleEn: truncateToMax(docItem.titleEn, 200),
    titleBn: truncateToMax(docItem.titleBn, 200),
    className: truncateToMax(docItem.className, 60),
    academicYear: truncateToMax(docItem.academicYear, 20),
    descriptionEn: truncateToMax(docItem.descriptionEn, 1500),
    descriptionBn: truncateToMax(docItem.descriptionBn, 1500),
    fileUrl: sanitizeUrl(docItem.fileUrl),
    fileName: truncateToMax(docItem.fileName, 200),
    isPublished: Boolean(docItem.isPublished),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(targetRef, basePayload);
    } else {
      await setDoc(targetRef, { ...basePayload, createdAt: serverTimestamp() });
    }
    return targetRef.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveStudentRecord(
  student: Omit<StudentRecord, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const targetRef = existingId ? doc(db, 'students', existingId) : doc(collection(db, 'students'));
  const path = `students/${targetRef.id}`;
  const basePayload: Record<string, unknown> = {
    studentIdCode: truncateToMax(student.studentIdCode, 40),
    rollNumber: truncateToMax(student.rollNumber, 30),
    nameEn: truncateToMax(student.nameEn, 160),
    nameBn: truncateToMax(student.nameBn, 160),
    className: truncateToMax(student.className, 60),
    section: truncateToMax(student.section, 40),
    academicYear: truncateToMax(student.academicYear, 20),
    guardianName: truncateToMax(student.guardianName, 160),
    guardianPhone: truncateToMax(student.guardianPhone, 30),
    address: truncateToMax(student.address, 400),
    isActive: Boolean(student.isActive),
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(targetRef, basePayload);
    } else {
      await setDoc(targetRef, { ...basePayload, createdAt: serverTimestamp() });
    }
    return targetRef.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updateMessageStatus(messageId: string, status: MessageStatus): Promise<void> {
  const path = `messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'messages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveSiteSetting(
  settingKey: string,
  payload: Partial<SiteSetting>,
): Promise<void> {
  const uid = auth.currentUser?.uid ?? '';
  const targetRef = doc(db, 'siteSettings', settingKey);
  const path = `siteSettings/${settingKey}`;

  const cleanPayload: Record<string, unknown> = {
    settingKey,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  const stringFields: Array<[keyof SiteSetting, number]> = [
    ['titleEn', 300],
    ['titleBn', 300],
    ['subtitleEn', 500],
    ['subtitleBn', 500],
    ['bodyEn', 15000],
    ['bodyBn', 15000],
    ['eiin', 40],
    ['establishedYear', 20],
    ['addressEn', 300],
    ['addressBn', 300],
    ['phone', 60],
    ['email', 160],
    ['officeHoursEn', 160],
    ['officeHoursBn', 160],
    ['principalNameEn', 160],
    ['principalNameBn', 160],
    ['statStudents', 40],
    ['statTeachers', 40],
    ['statDepartments', 40],
    ['statPassRate', 40],
  ];

  for (const [key, maxLen] of stringFields) {
    if (payload[key] !== undefined) {
      cleanPayload[key] = truncateToMax(String(payload[key]), maxLen);
    }
  }
  if (payload.principalPhotoUrl !== undefined) {
    cleanPayload.principalPhotoUrl = sanitizeUrl(payload.principalPhotoUrl);
  }
  if (payload.heroImageUrl !== undefined) {
    cleanPayload.heroImageUrl = sanitizeUrl(payload.heroImageUrl);
  }
  if (payload.statsVerified !== undefined) {
    cleanPayload.statsVerified = Boolean(payload.statsVerified);
  }

  try {
    const existingSnap = await getDoc(targetRef);
    if (existingSnap.exists()) {
      await updateDoc(targetRef, cleanPayload);
    } else {
      await setDoc(targetRef, cleanPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAdminAccount(adminData: {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'admin' | 'editor';
}): Promise<void> {
  const actorUid = auth.currentUser?.uid ?? '';
  const targetRef = doc(db, 'admins', adminData.uid);
  const path = `admins/${adminData.uid}`;
  try {
    const existingSnap = await getDoc(targetRef);
    if (existingSnap.exists()) {
      await updateDoc(targetRef, {
        email: truncateToMax(adminData.email, 160),
        displayName: truncateToMax(adminData.displayName, 120),
        role: adminData.role,
        addedBy: actorUid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(targetRef, {
        uid: adminData.uid,
        email: truncateToMax(adminData.email, 160),
        displayName: truncateToMax(adminData.displayName, 120),
        role: adminData.role,
        addedBy: actorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSingleSiteSetting(settingKey: string): Promise<SiteSetting | null> {
  if (!isValidIdFormat(settingKey)) return null;
  try {
    const snap = await getDoc(doc(db, 'siteSettings', settingKey));
    return snap.exists() ? (snap.data() as SiteSetting) : null;
  } catch {
    return null;
  }
}
