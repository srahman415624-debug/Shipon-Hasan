import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  MAX_ADMISSION_FILE_BYTES,
  buildResultLookupKey,
  filterNotices,
  generateTrackingNumber,
  sanitizeUrl,
  validateAdmissionInput,
  validateContactInput,
  validateUploadFile,
} from './validation';
import type { Notice } from '../types/models';

test('buildResultLookupKey normalizes inputs into a valid Firestore document ID', () => {
  const key = buildResultLookupKey({
    academicYear: '2026',
    className: 'Class 10 (Science)',
    examName: 'Annual Exam',
    identifier: 'Roll-1045',
  });
  assert.equal(key, '2026_class-10-science_annual-exam_roll-1045');
  assert.match(key, /^[a-zA-Z0-9_-]+$/);
});

test('generateTrackingNumber adheres to KASC-YYYY-XXXXXX format', () => {
  const tracking = generateTrackingNumber(2026, 'ab12cd');
  assert.equal(tracking, 'KASC-2026-AB12CD');
  assert.match(tracking, /^[A-Z0-9-]+$/);
});

test('sanitizeUrl allows https and bundled assets while blocking javascript/data URIs', () => {
  assert.equal(sanitizeUrl('https://example.com/file.pdf'), 'https://example.com/file.pdf');
  assert.equal(sanitizeUrl('/src/assets/images/hero.jpg'), '/src/assets/images/hero.jpg');
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>'), '');
});

test('validateUploadFile enforces allowed MIME types and file size bounds', () => {
  assert.deepEqual(
    validateUploadFile(
      { type: 'application/pdf', size: 1024 * 500, name: 'transcript.pdf' },
      ALLOWED_DOCUMENT_MIME_TYPES,
      MAX_ADMISSION_FILE_BYTES,
    ),
    { valid: true },
  );
  assert.deepEqual(
    validateUploadFile(
      { type: 'application/x-msdownload', size: 1024, name: 'bad.exe' },
      ALLOWED_DOCUMENT_MIME_TYPES,
      MAX_ADMISSION_FILE_BYTES,
    ),
    { valid: false, reason: 'type' },
  );
  assert.deepEqual(
    validateUploadFile(
      { type: 'application/pdf', size: MAX_ADMISSION_FILE_BYTES + 1, name: 'huge.pdf' },
      ALLOWED_DOCUMENT_MIME_TYPES,
      MAX_ADMISSION_FILE_BYTES,
    ),
    { valid: false, reason: 'size' },
  );
});

test('validateAdmissionInput catches missing/invalid fields and passes valid records', () => {
  const bad = validateAdmissionInput({
    applicantNameEn: '',
    dateOfBirth: '15-01-2012',
    gender: 'male',
    targetClass: '',
    academicGroup: 'science',
    guardianName: 'A',
    guardianRelation: 'Father',
    guardianPhone: '123',
    guardianEmail: 'not-an-email',
    address: 'ab',
  });
  assert.ok(bad.applicantNameEn);
  assert.ok(bad.dateOfBirth);
  assert.ok(bad.targetClass);
  assert.ok(bad.guardianName);
  assert.ok(bad.guardianPhone);
  assert.ok(bad.guardianEmail);
  assert.ok(bad.address);

  const ok = validateAdmissionInput({
    applicantNameEn: 'Nafis Rahman',
    dateOfBirth: '2012-03-14',
    gender: 'male',
    targetClass: 'Class 9',
    academicGroup: 'science',
    guardianName: 'Md. Tariqul Islam',
    guardianRelation: 'Father',
    guardianPhone: '+8801711000000',
    guardianEmail: 'guardian@example.com',
    address: 'House 12, Road 4, Kashinathpur',
  });
  assert.deepEqual(ok, {});
});

test('validateContactInput validates email and minimum lengths', () => {
  const errs = validateContactInput({
    senderName: 'A',
    senderEmail: 'bad',
    subject: '',
    messageBody: 'Hi',
  });
  assert.equal(Object.keys(errs).length, 4);
});

test('filterNotices filters by category, bilingual query, and sorts newest first', () => {
  const sample: Notice[] = [
    {
      id: 'n1',
      titleEn: 'Admission Circular 2026',
      titleBn: 'ভর্তি বিজ্ঞপ্তি ২০২৬',
      category: 'admission',
      descriptionEn: 'Online forms open.',
      descriptionBn: 'অনলাইন ফরম উন্মুক্ত।',
      publishedDate: '2026-11-10',
      isPublished: true,
      authorUid: 'admin1',
    },
    {
      id: 'n2',
      titleEn: 'Annual Exam Routine',
      titleBn: 'বার্ষিক পরীক্ষার রুটিন',
      category: 'exam',
      descriptionEn: 'Published for Class 6 to 10.',
      descriptionBn: 'ষষ্ঠ থেকে দশম শ্রেণির জন্য প্রকাশিত।',
      publishedDate: '2026-12-01',
      isPublished: true,
      authorUid: 'admin1',
    },
  ];
  assert.equal(filterNotices(sample, '', 'all')[0].id, 'n2');
  assert.equal(filterNotices(sample, 'ভর্তি', 'all').length, 1);
  assert.equal(filterNotices(sample, '', 'exam').length, 1);
});
