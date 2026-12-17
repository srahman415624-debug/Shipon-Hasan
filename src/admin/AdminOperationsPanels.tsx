import React, { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import {
  deleteCollectionDocument,
  deleteExamResult,
  saveAcademicDocument,
  saveAdminAccount,
  saveClassRoutine,
  saveExamResult,
  saveGalleryItem,
  saveNotice,
  saveSiteSetting,
  saveStudentRecord,
  saveTeacher,
  updateAdmissionStatus,
  updateMessageStatus,
  uploadAssetToStorage,
} from '../firebase/services';
import type {
  AcademicDocument,
  AdminUser,
  AdmissionApplication,
  ApplicationStatus,
  ClassRoutine,
  ContactMessage,
  ExamResult,
  GalleryItem,
  Notice,
  NoticeCategory,
  SiteSetting,
  StudentRecord,
  Teacher,
} from '../types/models';
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  isValidIdFormat,
  MAX_ADMIN_ASSET_BYTES,
  validateUploadFile,
} from '../utils/validation';

interface PanelProps {
  onRefresh: () => Promise<void>;
  onFeedback: (msg: string, isError?: boolean) => void;
}

function ConfirmDeleteButton({
  onConfirm,
  label = 'Delete',
}: {
  onConfirm: () => Promise<void>;
  label?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onConfirm();
            } finally {
              setBusy(false);
              setConfirming(false);
            }
          }}
          className="px-2.5 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-lg disabled:opacity-60"
        >
          {busy ? 'Deleting...' : 'Confirm'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(false)}
          className="px-2.5 py-1.5 border border-slate-300 text-slate-700 text-xs rounded-lg"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="px-3 py-1.5 border border-red-200 text-red-700 text-xs rounded-lg inline-flex items-center gap-1 hover:bg-red-50"
    >
      <Trash2 className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}

export function NoticesPanel({
  items,
  onRefresh,
  onFeedback,
}: PanelProps & { items: Notice[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    titleEn: '',
    titleBn: '',
    category: 'general' as NoticeCategory,
    descriptionEn: '',
    descriptionBn: '',
    publishedDate: new Date().toISOString().slice(0, 10),
    attachmentUrl: '',
    attachmentName: '',
    isPublished: true,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, ALLOWED_DOCUMENT_MIME_TYPES, MAX_ADMIN_ASSET_BYTES);
    if (!check.valid) {
      onFeedback('Invalid file type or size (>10 MB). Use PDF or image.', true);
      return;
    }
    setUploading(true);
    try {
      const res = await uploadAssetToStorage('public/notices', file);
      setForm((p) => ({ ...p, attachmentUrl: res.url, attachmentName: res.fileName }));
      onFeedback('Attachment uploaded.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      form.titleEn.trim().length < 2 ||
      form.titleBn.trim().length < 2 ||
      form.descriptionEn.trim().length < 2 ||
      form.descriptionBn.trim().length < 2
    ) {
      onFeedback('English and Bangla title and description (min 2 chars each) are required.', true);
      return;
    }
    setSaving(true);
    try {
      await saveNotice(form, editingId ?? undefined);
      setEditingId(null);
      setForm({
        titleEn: '',
        titleBn: '',
        category: 'general',
        descriptionEn: '',
        descriptionBn: '',
        publishedDate: new Date().toISOString().slice(0, 10),
        attachmentUrl: '',
        attachmentName: '',
        isPublished: true,
      });
      await onRefresh();
      onFeedback('Notice saved successfully.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0B1F3A]">
          {editingId ? 'Edit Notice' : 'Publish New Notice'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Title (English) *"
            value={form.titleEn}
            onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="শিরোনাম (বাংলা) *"
            value={form.titleBn}
            onChange={(e) => setForm({ ...form, titleBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as NoticeCategory })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="general">General</option>
            <option value="academic">Academic</option>
            <option value="exam">Examination</option>
            <option value="admission">Admission</option>
            <option value="event">Event</option>
            <option value="urgent">Urgent</option>
          </select>
          <input
            type="date"
            value={form.publishedDate}
            onChange={(e) => setForm({ ...form, publishedDate: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            rows={4}
            placeholder="Description (English) *"
            value={form.descriptionEn}
            onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <textarea
            rows={4}
            placeholder="বিস্তারিত বিবরণ (বাংলা) *"
            value={form.descriptionBn}
            onChange={(e) => setForm({ ...form, descriptionBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-medium cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : form.attachmentName || 'Upload PDF Attachment'}</span>
            <input type="file" accept=".pdf,image/*" onChange={handleFile} className="sr-only" />
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            <span>Published to Public Board</span>
          </label>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {saving ? 'Saving...' : editingId ? 'Update Notice' : 'Save Notice'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2.5 border border-slate-300 text-sm rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No notices recorded yet.</p>
        ) : (
          items.map((n) => (
            <div key={n.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">
                  {n.category} · {n.publishedDate} · {n.isPublished ? 'Published' : 'Draft'}
                </p>
                <p className="text-sm font-semibold text-[#0B1F3A]">{n.titleEn}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(n.id);
                    setForm({
                      titleEn: n.titleEn,
                      titleBn: n.titleBn,
                      category: n.category,
                      descriptionEn: n.descriptionEn,
                      descriptionBn: n.descriptionBn,
                      publishedDate: n.publishedDate,
                      attachmentUrl: n.attachmentUrl || '',
                      attachmentName: n.attachmentName || '',
                      isPublished: n.isPublished,
                    });
                  }}
                  className="px-3 py-1.5 border border-slate-300 text-xs rounded-lg"
                >
                  Edit
                </button>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    try {
                      await deleteCollectionDocument('notices', n.id);
                      await onRefresh();
                      onFeedback('Notice deleted.');
                    } catch (err) {
                      onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                    }
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function TeachersPanel({
  items,
  onRefresh,
  onFeedback,
}: PanelProps & { items: Teacher[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    nameEn: '',
    nameBn: '',
    designationEn: '',
    designationBn: '',
    departmentEn: '',
    departmentBn: '',
    qualificationEn: '',
    qualificationBn: '',
    photoUrl: '',
    officeEmail: '',
    displayOrder: 1,
    isLeadership: false,
    isActive: true,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, ALLOWED_IMAGE_MIME_TYPES, MAX_ADMIN_ASSET_BYTES);
    if (!check.valid) {
      onFeedback('Use JPG, PNG, or WEBP under 10 MB.', true);
      return;
    }
    setUploading(true);
    try {
      const res = await uploadAssetToStorage('public/teachers', file);
      setForm((p) => ({ ...p, photoUrl: res.url }));
      onFeedback('Teacher photo uploaded.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      form.nameEn.trim().length < 2 ||
      form.nameBn.trim().length < 2 ||
      form.designationEn.trim().length < 2 ||
      form.designationBn.trim().length < 2 ||
      form.departmentEn.trim().length < 2 ||
      form.departmentBn.trim().length < 2
    ) {
      onFeedback(
        'Name, Designation, and Department in both English and Bangla (min 2 chars each) are required.',
        true,
      );
      return;
    }
    setSaving(true);
    try {
      await saveTeacher(form, editingId ?? undefined);
      setEditingId(null);
      setForm({
        nameEn: '',
        nameBn: '',
        designationEn: '',
        designationBn: '',
        departmentEn: '',
        departmentBn: '',
        qualificationEn: '',
        qualificationBn: '',
        photoUrl: '',
        officeEmail: '',
        displayOrder: 1,
        isLeadership: false,
        isActive: true,
      });
      await onRefresh();
      onFeedback('Faculty record saved.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0B1F3A]">
          {editingId ? 'Edit Faculty / Staff' : 'Add Teacher or Staff Member'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Full Name (English) *"
            value={form.nameEn}
            onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="পূর্ণ নাম (বাংলা) *"
            value={form.nameBn}
            onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Designation (English) *"
            value={form.designationEn}
            onChange={(e) => setForm({ ...form, designationEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="পদবি (বাংলা) *"
            value={form.designationBn}
            onChange={(e) => setForm({ ...form, designationBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Department (English) *"
            value={form.departmentEn}
            onChange={(e) => setForm({ ...form, departmentEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="বিভাগ (বাংলা) *"
            value={form.departmentBn}
            onChange={(e) => setForm({ ...form, departmentBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Qualifications (English)"
            value={form.qualificationEn}
            onChange={(e) => setForm({ ...form, qualificationEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="email"
            placeholder="Institutional Email"
            value={form.officeEmail}
            onChange={(e) => setForm({ ...form, officeEmail: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : form.photoUrl ? 'Photo Attached' : 'Upload Photo'}</span>
            <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isLeadership}
              onChange={(e) => setForm({ ...form, isLeadership: e.target.checked })}
            />
            <span>Leadership / Governing Roster</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span>Active on Website</span>
          </label>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {saving ? 'Saving...' : editingId ? 'Update Faculty Member' : 'Add Faculty Member'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2.5 border border-slate-300 text-sm rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No faculty records yet.</p>
        ) : (
          items.map((tItem) => (
            <div key={tItem.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A]">{tItem.nameEn}</p>
                <p className="text-xs text-slate-500">
                  {tItem.designationEn} · {tItem.departmentEn}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(tItem.id);
                    setForm({
                      nameEn: tItem.nameEn,
                      nameBn: tItem.nameBn,
                      designationEn: tItem.designationEn,
                      designationBn: tItem.designationBn,
                      departmentEn: tItem.departmentEn,
                      departmentBn: tItem.departmentBn,
                      qualificationEn: tItem.qualificationEn || '',
                      qualificationBn: tItem.qualificationBn || '',
                      photoUrl: tItem.photoUrl || '',
                      officeEmail: tItem.officeEmail || '',
                      displayOrder: tItem.displayOrder,
                      isLeadership: tItem.isLeadership,
                      isActive: tItem.isActive,
                    });
                  }}
                  className="px-3 py-1.5 border border-slate-300 text-xs rounded-lg"
                >
                  Edit
                </button>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    try {
                      await deleteCollectionDocument('teachers', tItem.id);
                      await onRefresh();
                      onFeedback('Teacher deleted.');
                    } catch (err) {
                      onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                    }
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdmissionsPanel({
  items,
  onRefresh,
  onFeedback,
}: PanelProps & { items: AdmissionApplication[] }) {
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  const updateStatus = async (app: AdmissionApplication, status: ApplicationStatus) => {
    try {
      await updateAdmissionStatus(
        app.id,
        app.trackingNumber,
        status,
        remarksMap[app.id] ?? app.adminRemarks ?? '',
      );
      await onRefresh();
      onFeedback(`Application ${app.trackingNumber} marked ${status}.`);
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Status update failed.', true);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
      {items.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">No admission applications submitted yet.</p>
      ) : (
        items.map((app) => (
          <div key={app.id} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#A17A14] font-semibold">
                  {app.trackingNumber} · {app.status.toUpperCase()}
                </p>
                <h4 className="text-base font-bold text-[#0B1F3A]">{app.applicantNameEn}</h4>
                <p className="text-xs text-slate-600">
                  Class: {app.targetClass} ({app.academicGroup}) · DOB: {app.dateOfBirth} ·
                  Guardian: {app.guardianName} ({app.guardianPhone})
                </p>
              </div>
              {app.documentUrl && (
                <a
                  href={app.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#0B1F3A] underline"
                >
                  View Uploaded Document
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Admin review remarks..."
                value={remarksMap[app.id] ?? app.adminRemarks ?? ''}
                onChange={(e) => setRemarksMap({ ...remarksMap, [app.id]: e.target.value })}
                className="flex-1 min-w-[200px] px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
              />
              <button
                type="button"
                onClick={() => void updateStatus(app, 'under_review')}
                className="px-3 py-1.5 border border-slate-300 text-xs font-medium rounded-lg"
              >
                Under Review
              </button>
              <button
                type="button"
                onClick={() => void updateStatus(app, 'approved')}
                className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-medium rounded-lg"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => void updateStatus(app, 'rejected')}
                className="px-3 py-1.5 bg-red-700 text-white text-xs font-medium rounded-lg"
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function ResultsPanel({
  items,
  onRefresh,
  onFeedback,
}: PanelProps & { items: ExamResult[] }) {
  const [form, setForm] = useState({
    studentIdCode: '',
    rollNumber: '',
    studentNameEn: '',
    studentNameBn: '',
    examName: 'Annual Examination',
    className: 'Class 10',
    academicYear: '2026',
    gpa: '',
    grade: '',
    status: 'pass' as 'pass' | 'fail' | 'withheld',
    subjectsSummary: '',
    remarks: '',
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const idCode = form.studentIdCode.trim();
    const roll = form.rollNumber.trim();
    if (!isValidIdFormat(idCode) || !isValidIdFormat(roll)) {
      onFeedback('Student ID and Roll Number may only contain letters, digits, hyphens, and underscores.', true);
      return;
    }
    if (
      form.studentNameEn.trim().length < 2 ||
      form.examName.trim().length < 2 ||
      !form.className.trim() ||
      form.academicYear.trim().length < 4 ||
      !form.gpa.trim() ||
      !form.grade.trim()
    ) {
      onFeedback('Student ID, Roll, Full Name, Class, Exam, Year (4+ chars), GPA, and Grade are required.', true);
      return;
    }
    setSaving(true);
    try {
      await saveExamResult({ ...form, studentIdCode: idCode, rollNumber: roll });
      setForm({
        ...form,
        studentIdCode: '',
        rollNumber: '',
        studentNameEn: '',
        studentNameBn: '',
        gpa: '',
        grade: '',
        subjectsSummary: '',
        remarks: '',
      });
      await onRefresh();
      onFeedback('Exam result saved and lookup index updated.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0B1F3A]">Publish Exam Result</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Student ID (e.g. KASC-2026-001) *"
            value={form.studentIdCode}
            onChange={(e) => setForm({ ...form, studentIdCode: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Roll Number (e.g. 1045) *"
            value={form.rollNumber}
            onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Student Full Name *"
            value={form.studentNameEn}
            onChange={(e) => setForm({ ...form, studentNameEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Class (e.g. Class 10) *"
            value={form.className}
            onChange={(e) => setForm({ ...form, className: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Exam Name *"
            value={form.examName}
            onChange={(e) => setForm({ ...form, examName: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Academic Year *"
            value={form.academicYear}
            onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="GPA (e.g. 5.00) *"
            value={form.gpa}
            onChange={(e) => setForm({ ...form, gpa: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Grade (e.g. A+) *"
            value={form.grade}
            onChange={(e) => setForm({ ...form, grade: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as 'pass' | 'fail' | 'withheld' })
            }
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="pass">Pass</option>
            <option value="fail">Fail</option>
            <option value="withheld">Withheld</option>
          </select>
        </div>
        <textarea
          rows={3}
          placeholder="Subject-wise marks / grade summary"
          value={form.subjectsSummary}
          onChange={(e) => setForm({ ...form, subjectsSummary: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
          />
          <span>Published to Result Portal</span>
        </label>
        <div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {saving ? 'Publishing...' : 'Publish Result'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No exam results published yet.</p>
        ) : (
          items.map((r) => (
            <div key={r.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A]">
                  {r.studentNameEn} · Roll {r.rollNumber} ({r.studentIdCode})
                </p>
                <p className="text-xs text-slate-500">
                  {r.className} · {r.examName} {r.academicYear} · GPA {r.gpa} ({r.grade})
                </p>
              </div>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  try {
                    await deleteExamResult(r);
                    await onRefresh();
                    onFeedback('Result deleted.');
                  } catch (err) {
                    onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                  }
                }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function StudentsPanel({
  items,
  onRefresh,
  onFeedback,
}: PanelProps & { items: StudentRecord[] }) {
  const [form, setForm] = useState({
    studentIdCode: '',
    rollNumber: '',
    nameEn: '',
    nameBn: '',
    className: 'Class 10',
    section: 'A',
    academicYear: '2026',
    guardianName: '',
    guardianPhone: '',
    address: '',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const idCode = form.studentIdCode.trim();
    const roll = form.rollNumber.trim();
    if (!isValidIdFormat(idCode) || idCode.length < 2 || !isValidIdFormat(roll)) {
      onFeedback('Student ID (min 2 chars) and Roll may only use letters, digits, hyphens, and underscores.', true);
      return;
    }
    if (
      form.nameEn.trim().length < 2 ||
      form.nameBn.trim().length < 2 ||
      form.guardianName.trim().length < 2 ||
      form.guardianPhone.trim().length < 6
    ) {
      onFeedback('English & Bangla name (2+ chars), Guardian name, and Guardian phone (6+ chars) are required.', true);
      return;
    }
    setSaving(true);
    try {
      await saveStudentRecord({ ...form, studentIdCode: idCode, rollNumber: roll });
      setForm({
        ...form,
        studentIdCode: '',
        rollNumber: '',
        nameEn: '',
        nameBn: '',
        guardianName: '',
        guardianPhone: '',
        address: '',
      });
      await onRefresh();
      onFeedback('Private student record saved.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0B1F3A]">Private Student Roster (Admin-Only)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Student ID *"
            value={form.studentIdCode}
            onChange={(e) => setForm({ ...form, studentIdCode: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Roll Number *"
            value={form.rollNumber}
            onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Name (English) *"
            value={form.nameEn}
            onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="নাম (বাংলা) *"
            value={form.nameBn}
            onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Guardian Name *"
            value={form.guardianName}
            onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Guardian Phone *"
            value={form.guardianPhone}
            onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Student Record'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No student records yet.</p>
        ) : (
          items.map((st) => (
            <div key={st.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A]">
                  {st.nameEn} · {st.studentIdCode} (Roll {st.rollNumber})
                </p>
                <p className="text-xs text-slate-500">
                  {st.className} {st.section} · Guardian: {st.guardianName} ({st.guardianPhone})
                </p>
              </div>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  try {
                    await deleteCollectionDocument('students', st.id);
                    await onRefresh();
                    onFeedback('Student record deleted.');
                  } catch (err) {
                    onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                  }
                }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function RoutinesPanel({
  items,
  onRefresh,
  onFeedback,
}: PanelProps & { items: ClassRoutine[] }) {
  const [form, setForm] = useState({
    titleEn: '',
    titleBn: '',
    className: 'Class 10',
    section: '',
    academicYear: '2026',
    scheduleTextEn: '',
    scheduleTextBn: '',
    pdfUrl: '',
    isPublished: true,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, ALLOWED_DOCUMENT_MIME_TYPES, MAX_ADMIN_ASSET_BYTES);
    if (!check.valid) {
      onFeedback('Invalid PDF/image or size >10 MB.', true);
      return;
    }
    setUploading(true);
    try {
      const res = await uploadAssetToStorage('public/routines', file);
      setForm((p) => ({ ...p, pdfUrl: res.url }));
      onFeedback('Routine file uploaded.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      form.titleEn.trim().length < 2 ||
      form.titleBn.trim().length < 2 ||
      !form.className.trim() ||
      form.academicYear.trim().length < 4
    ) {
      onFeedback('Routine title (EN & BN, 2+ chars), Class, and Year (4+ chars) are required.', true);
      return;
    }
    setSaving(true);
    try {
      await saveClassRoutine(form);
      setForm({
        ...form,
        titleEn: '',
        titleBn: '',
        scheduleTextEn: '',
        scheduleTextBn: '',
        pdfUrl: '',
      });
      await onRefresh();
      onFeedback('Class routine published.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0B1F3A]">Publish Class Routine</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Routine Title (EN) *"
            value={form.titleEn}
            onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="রুটিন শিরোনাম (বাংলা) *"
            value={form.titleBn}
            onChange={(e) => setForm({ ...form, titleBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Class *"
            value={form.className}
            onChange={(e) => setForm({ ...form, className: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Academic Year *"
            value={form.academicYear}
            onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Schedule details (English)"
          value={form.scheduleTextEn}
          onChange={(e) => setForm({ ...form, scheduleTextEn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <div className="flex flex-wrap gap-4 items-center">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : form.pdfUrl ? 'PDF Attached' : 'Upload Routine PDF'}</span>
            <input type="file" accept=".pdf,image/*" onChange={handleUpload} className="sr-only" />
          </label>
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Routine'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No class routines published yet.</p>
        ) : (
          items.map((r) => (
            <div key={r.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A]">{r.titleEn}</p>
                <p className="text-xs text-slate-500">
                  {r.className} · {r.academicYear}
                </p>
              </div>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  try {
                    await deleteCollectionDocument('routines', r.id);
                    await onRefresh();
                    onFeedback('Routine deleted.');
                  } catch (err) {
                    onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                  }
                }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function GalleryAndDocsPanel({
  galleries,
  documents,
  onRefresh,
  onFeedback,
}: PanelProps & { galleries: GalleryItem[]; documents: AcademicDocument[] }) {
  const [galForm, setGalForm] = useState({
    mediaType: 'photo' as 'photo' | 'video',
    titleEn: '',
    titleBn: '',
    captionEn: '',
    captionBn: '',
    category: 'campus' as 'campus' | 'academic' | 'cultural' | 'sports' | 'ceremony',
    mediaUrl: '',
    thumbnailUrl: '',
    eventDate: '',
    isPublished: true,
  });
  const [uploadingGal, setUploadingGal] = useState(false);
  const [savingGal, setSavingGal] = useState(false);

  const [docForm, setDocForm] = useState({
    docType: 'syllabus' as 'syllabus' | 'calendar' | 'prospectus' | 'form',
    titleEn: '',
    titleBn: '',
    className: '',
    academicYear: '2026',
    descriptionEn: '',
    descriptionBn: '',
    fileUrl: '',
    fileName: '',
    isPublished: true,
  });
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [savingDoc, setSavingDoc] = useState(false);

  const uploadGalleryPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, ALLOWED_IMAGE_MIME_TYPES, MAX_ADMIN_ASSET_BYTES);
    if (!check.valid) {
      onFeedback('Invalid image or size >10 MB.', true);
      return;
    }
    setUploadingGal(true);
    try {
      const res = await uploadAssetToStorage('public/gallery', file);
      setGalForm((p) => ({ ...p, mediaUrl: res.url }));
      onFeedback('Gallery image uploaded.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setUploadingGal(false);
    }
  };

  const uploadDocumentFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, ALLOWED_DOCUMENT_MIME_TYPES, MAX_ADMIN_ASSET_BYTES);
    if (!check.valid) {
      onFeedback('Invalid PDF/image or size >10 MB.', true);
      return;
    }
    setUploadingDoc(true);
    try {
      const res = await uploadAssetToStorage('public/documents', file);
      setDocForm((p) => ({ ...p, fileUrl: res.url, fileName: res.fileName }));
      onFeedback('Document uploaded.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setUploadingDoc(false);
    }
  };

  return (
    <div className="space-y-10">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            galForm.titleEn.trim().length < 2 ||
            galForm.titleBn.trim().length < 2 ||
            (!galForm.mediaUrl.startsWith('https://') && !galForm.mediaUrl.startsWith('/src/assets/'))
          ) {
            onFeedback('Gallery titles (2+ chars) and a valid https:// media URL or uploaded photo are required.', true);
            return;
          }
          setSavingGal(true);
          try {
            await saveGalleryItem(galForm);
            setGalForm({ ...galForm, titleEn: '', titleBn: '', mediaUrl: '' });
            await onRefresh();
            onFeedback('Gallery item saved.');
          } catch (err) {
            onFeedback(err instanceof Error ? err.message : 'Save failed.', true);
          } finally {
            setSavingGal(false);
          }
        }}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0B1F3A]">Add Photo / Video Gallery Item</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select
            value={galForm.mediaType}
            onChange={(e) => setGalForm({ ...galForm, mediaType: e.target.value as 'photo' | 'video' })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="photo">Photo</option>
            <option value="video">Video</option>
          </select>
          <input
            type="text"
            placeholder="Title (EN) *"
            value={galForm.titleEn}
            onChange={(e) => setGalForm({ ...galForm, titleEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="শিরোনাম (বাংলা) *"
            value={galForm.titleBn}
            onChange={(e) => setGalForm({ ...galForm, titleBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="url"
            placeholder="Media URL (https://...) or Upload Image"
            value={galForm.mediaUrl}
            onChange={(e) => setGalForm({ ...galForm, mediaUrl: e.target.value })}
            className="flex-1 min-w-[240px] px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploadingGal ? 'Uploading...' : 'Upload Photo'}</span>
            <input type="file" accept="image/*" onChange={uploadGalleryPhoto} className="sr-only" />
          </label>
          <button
            type="submit"
            disabled={savingGal || uploadingGal}
            className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {savingGal ? 'Saving...' : 'Save Gallery Item'}
          </button>
        </div>
      </form>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            docForm.titleEn.trim().length < 2 ||
            docForm.titleBn.trim().length < 2 ||
            !docForm.fileUrl.startsWith('https://')
          ) {
            onFeedback('Document titles (2+ chars) and a valid uploaded/https:// PDF URL are required.', true);
            return;
          }
          setSavingDoc(true);
          try {
            await saveAcademicDocument(docForm);
            setDocForm({ ...docForm, titleEn: '', titleBn: '', fileUrl: '', fileName: '' });
            await onRefresh();
            onFeedback('Academic document published.');
          } catch (err) {
            onFeedback(err instanceof Error ? err.message : 'Save failed.', true);
          } finally {
            setSavingDoc(false);
          }
        }}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0B1F3A]">Upload Syllabus / Calendar / Form</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <select
            value={docForm.docType}
            onChange={(e) =>
              setDocForm({
                ...docForm,
                docType: e.target.value as 'syllabus' | 'calendar' | 'prospectus' | 'form',
              })
            }
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="syllabus">Syllabus</option>
            <option value="calendar">Academic Calendar</option>
            <option value="prospectus">Prospectus</option>
            <option value="form">Downloadable Form</option>
          </select>
          <input
            type="text"
            placeholder="Title (EN) *"
            value={docForm.titleEn}
            onChange={(e) => setDocForm({ ...docForm, titleEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="শিরোনাম (বাংলা) *"
            value={docForm.titleBn}
            onChange={(e) => setDocForm({ ...docForm, titleBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Class (Optional)"
            value={docForm.className}
            onChange={(e) => setDocForm({ ...docForm, className: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="url"
            placeholder="Or paste https:// Document PDF URL"
            value={docForm.fileUrl}
            onChange={(e) => setDocForm({ ...docForm, fileUrl: e.target.value })}
            className="flex-1 min-w-[220px] px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploadingDoc ? 'Uploading...' : docForm.fileName || 'Upload Document PDF'}</span>
            <input type="file" accept=".pdf,image/*" onChange={uploadDocumentFile} className="sr-only" />
          </label>
          <button
            type="submit"
            disabled={savingDoc || uploadingDoc}
            className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {savingDoc ? 'Publishing...' : 'Publish Document'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          <p className="p-4 text-xs font-semibold uppercase text-slate-500">Gallery Items ({galleries.length})</p>
          {galleries.map((g) => (
            <div key={g.id} className="p-4 flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{g.titleEn}</span>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  try {
                    await deleteCollectionDocument('galleries', g.id);
                    await onRefresh();
                    onFeedback('Gallery item deleted.');
                  } catch (err) {
                    onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                  }
                }}
              />
            </div>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          <p className="p-4 text-xs font-semibold uppercase text-slate-500">Published Documents ({documents.length})</p>
          {documents.map((d) => (
            <div key={d.id} className="p-4 flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{d.titleEn}</span>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  try {
                    await deleteCollectionDocument('documents', d.id);
                    await onRefresh();
                    onFeedback('Document deleted.');
                  } catch (err) {
                    onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                  }
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SettingsMessagesAdminPanel({
  mode,
  settings,
  messages,
  admins,
  onRefresh,
  onFeedback,
}: PanelProps & {
  mode: 'settings' | 'messages' | 'admins';
  settings: Record<string, SiteSetting>;
  messages: ContactMessage[];
  admins: AdminUser[];
}) {
  const [generalForm, setGeneralForm] = useState({
    eiin: settings.general?.eiin ?? '',
    establishedYear: settings.general?.establishedYear ?? '',
    addressEn: settings.general?.addressEn ?? '',
    addressBn: settings.general?.addressBn ?? '',
    phone: settings.general?.phone ?? '',
    email: settings.general?.email ?? '',
    heroImageUrl: settings.general?.heroImageUrl ?? '',
    statStudents: settings.general?.statStudents ?? '',
    statTeachers: settings.general?.statTeachers ?? '',
    statDepartments: settings.general?.statDepartments ?? '',
    statPassRate: settings.general?.statPassRate ?? '',
    statsVerified: Boolean(settings.general?.statsVerified),
  });

  const [homepageForm, setHomepageForm] = useState({
    titleEn: settings.homepage?.titleEn ?? '',
    titleBn: settings.homepage?.titleBn ?? '',
    subtitleEn: settings.homepage?.subtitleEn ?? '',
    subtitleBn: settings.homepage?.subtitleBn ?? '',
    bodyEn: settings.homepage?.bodyEn ?? '',
    bodyBn: settings.homepage?.bodyBn ?? '',
    heroImageUrl: settings.homepage?.heroImageUrl ?? '',
  });

  const [principalForm, setPrincipalForm] = useState({
    principalNameEn: settings.principal?.principalNameEn ?? '',
    principalNameBn: settings.principal?.principalNameBn ?? '',
    principalPhotoUrl: settings.principal?.principalPhotoUrl ?? '',
    bodyEn: settings.principal?.bodyEn ?? '',
    bodyBn: settings.principal?.bodyBn ?? '',
  });

  const [aboutForm, setAboutForm] = useState({
    titleEn: settings.about?.titleEn ?? '',
    titleBn: settings.about?.titleBn ?? '',
    heroImageUrl: settings.about?.heroImageUrl ?? '',
    bodyEn: settings.about?.bodyEn ?? '',
    bodyBn: settings.about?.bodyBn ?? '',
  });

  const [historyForm, setHistoryForm] = useState({
    bodyEn: settings.history?.bodyEn ?? '',
    bodyBn: settings.history?.bodyBn ?? '',
  });

  useEffect(() => {
    setGeneralForm({
      eiin: settings.general?.eiin ?? '',
      establishedYear: settings.general?.establishedYear ?? '',
      addressEn: settings.general?.addressEn ?? '',
      addressBn: settings.general?.addressBn ?? '',
      phone: settings.general?.phone ?? '',
      email: settings.general?.email ?? '',
      heroImageUrl: settings.general?.heroImageUrl ?? '',
      statStudents: settings.general?.statStudents ?? '',
      statTeachers: settings.general?.statTeachers ?? '',
      statDepartments: settings.general?.statDepartments ?? '',
      statPassRate: settings.general?.statPassRate ?? '',
      statsVerified: Boolean(settings.general?.statsVerified),
    });
    setHomepageForm({
      titleEn: settings.homepage?.titleEn ?? '',
      titleBn: settings.homepage?.titleBn ?? '',
      subtitleEn: settings.homepage?.subtitleEn ?? '',
      subtitleBn: settings.homepage?.subtitleBn ?? '',
      bodyEn: settings.homepage?.bodyEn ?? '',
      bodyBn: settings.homepage?.bodyBn ?? '',
      heroImageUrl: settings.homepage?.heroImageUrl ?? '',
    });
    setPrincipalForm({
      principalNameEn: settings.principal?.principalNameEn ?? '',
      principalNameBn: settings.principal?.principalNameBn ?? '',
      principalPhotoUrl: settings.principal?.principalPhotoUrl ?? '',
      bodyEn: settings.principal?.bodyEn ?? '',
      bodyBn: settings.principal?.bodyBn ?? '',
    });
    setAboutForm({
      titleEn: settings.about?.titleEn ?? '',
      titleBn: settings.about?.titleBn ?? '',
      heroImageUrl: settings.about?.heroImageUrl ?? '',
      bodyEn: settings.about?.bodyEn ?? '',
      bodyBn: settings.about?.bodyBn ?? '',
    });
    setHistoryForm({
      bodyEn: settings.history?.bodyEn ?? '',
      bodyBn: settings.history?.bodyBn ?? '',
    });
  }, [settings]);

  const [adminForm, setAdminForm] = useState({
    uid: '',
    email: '',
    displayName: '',
    role: 'admin' as 'super_admin' | 'admin' | 'editor',
  });
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadingImageKey, setUploadingImageKey] = useState<string | null>(null);

  const handleSiteImageUpload = async (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>,
    onUrl: (url: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, ALLOWED_IMAGE_MIME_TYPES, MAX_ADMIN_ASSET_BYTES);
    if (!check.valid) {
      onFeedback('Use JPG, PNG, or WEBP under 10 MB.', true);
      return;
    }
    setUploadingImageKey(key);
    try {
      const res = await uploadAssetToStorage('public/site', file);
      onUrl(res.url);
      onFeedback('Image uploaded. Click Save below to apply it to the website.');
    } catch (err) {
      onFeedback(err instanceof Error ? err.message : 'Image upload failed.', true);
    } finally {
      setUploadingImageKey(null);
    }
  };

  if (mode === 'messages') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {messages.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">Inbox is empty.</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="p-5 space-y-2">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="text-sm font-bold text-[#0B1F3A]">
                  {m.subject} — {m.senderName} ({m.senderEmail})
                </p>
                <span className="text-xs uppercase font-semibold text-[#A17A14]">{m.status}</span>
              </div>
              <p className="text-sm text-slate-700">{m.messageBody}</p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await updateMessageStatus(m.id, 'read');
                      await onRefresh();
                      onFeedback('Message marked as read.');
                    } catch (err) {
                      onFeedback(err instanceof Error ? err.message : 'Update failed.', true);
                    }
                  }}
                  className="px-3 py-1 border border-slate-300 text-xs rounded-lg"
                >
                  Mark Read
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await updateMessageStatus(m.id, 'replied');
                      await onRefresh();
                      onFeedback('Message marked as replied.');
                    } catch (err) {
                      onFeedback(err instanceof Error ? err.message : 'Update failed.', true);
                    }
                  }}
                  className="px-3 py-1 border border-slate-300 text-xs rounded-lg"
                >
                  Mark Replied
                </button>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    try {
                      await deleteCollectionDocument('messages', m.id);
                      await onRefresh();
                      onFeedback('Message deleted.');
                    } catch (err) {
                      onFeedback(err instanceof Error ? err.message : 'Delete failed.', true);
                    }
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  if (mode === 'admins') {
    return (
      <div className="space-y-6">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const uid = adminForm.uid.trim();
            if (!isValidIdFormat(uid) || !adminForm.email.trim() || !adminForm.displayName.trim()) {
              onFeedback('Valid Firebase Auth UID, email, and display name are required.', true);
              return;
            }
            setSavingKey('admin');
            try {
              await saveAdminAccount({ ...adminForm, uid });
              setAdminForm({ uid: '', email: '', displayName: '', role: 'admin' });
              await onRefresh();
              onFeedback('Admin account saved.');
            } catch (err) {
              onFeedback(err instanceof Error ? err.message : 'Unable to save admin account.', true);
            } finally {
              setSavingKey(null);
            }
          }}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-[#0B1F3A]">Authorize New Administrator</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Firebase Auth UID *"
              value={adminForm.uid}
              onChange={(e) => setAdminForm({ ...adminForm, uid: e.target.value })}
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="email"
              placeholder="Google Email *"
              value={adminForm.email}
              onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Display Name *"
              value={adminForm.displayName}
              onChange={(e) => setAdminForm({ ...adminForm, displayName: e.target.value })}
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={adminForm.role}
              onChange={(e) =>
                setAdminForm({
                  ...adminForm,
                  role: e.target.value as 'super_admin' | 'admin' | 'editor',
                })
              }
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
              <option value="editor">Editor</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={savingKey === 'admin'}
            className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {savingKey === 'admin' ? 'Saving...' : 'Add Admin'}
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {admins.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Bootstrap admin active (shiponhasan857@gmail.com). Add additional administrators above.
            </p>
          ) : (
            admins.map((a) => (
              <div key={a.uid} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">{a.displayName}</p>
                  <p className="text-xs text-slate-500">
                    {a.email} · {a.role} · UID: {a.uid}
                  </p>
                </div>
                <ConfirmDeleteButton
                  label="Remove"
                  onConfirm={async () => {
                    try {
                      await deleteCollectionDocument('admins', a.uid);
                      await onRefresh();
                      onFeedback('Admin removed.');
                    } catch (err) {
                      onFeedback(err instanceof Error ? err.message : 'Unable to remove admin.', true);
                    }
                  }}
                />
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSavingKey('homepage');
          try {
            await saveSiteSetting('homepage', homepageForm);
            await onRefresh();
            onFeedback('Homepage hero banner and welcome content saved.');
          } catch (err) {
            onFeedback(err instanceof Error ? err.message : 'Failed to save homepage content.', true);
          } finally {
            setSavingKey(null);
          }
        }}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0B1F3A]">
          Homepage Hero Banner & Welcome Message
        </h3>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="url"
            placeholder="Hero Banner Image URL (https://...) or Upload Campus Photo"
            value={homepageForm.heroImageUrl}
            onChange={(e) => setHomepageForm({ ...homepageForm, heroImageUrl: e.target.value })}
            className="flex-1 min-w-[240px] px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4" />
            <span>{uploadingImageKey === 'homepage' ? 'Uploading...' : 'Upload Hero Photo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                void handleSiteImageUpload('homepage', e, (url) =>
                  setHomepageForm((p) => ({ ...p, heroImageUrl: url })),
                )
              }
              className="sr-only"
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Hero Headline (English)"
            value={homepageForm.titleEn}
            onChange={(e) => setHomepageForm({ ...homepageForm, titleEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="হিরো শিরোনাম (বাংলা)"
            value={homepageForm.titleBn}
            onChange={(e) => setHomepageForm({ ...homepageForm, titleBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Hero Subheadline (English)"
            value={homepageForm.subtitleEn}
            onChange={(e) => setHomepageForm({ ...homepageForm, subtitleEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="হিরো উপ-শিরোনাম (বাংলা)"
            value={homepageForm.subtitleBn}
            onChange={(e) => setHomepageForm({ ...homepageForm, subtitleBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Welcome Message (English)"
          value={homepageForm.bodyEn}
          onChange={(e) => setHomepageForm({ ...homepageForm, bodyEn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <textarea
          rows={3}
          placeholder="স্বাগত বার্তা (বাংলা)"
          value={homepageForm.bodyBn}
          onChange={(e) => setHomepageForm({ ...homepageForm, bodyBn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          disabled={savingKey === 'homepage' || uploadingImageKey === 'homepage'}
          className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          {savingKey === 'homepage' ? 'Saving...' : 'Save Homepage & Hero Banner'}
        </button>
      </form>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSavingKey('general');
          try {
            await saveSiteSetting('general', generalForm);
            await onRefresh();
            onFeedback('Official institution settings and verified statistics saved.');
          } catch (err) {
            onFeedback(err instanceof Error ? err.message : 'Failed to save settings.', true);
          } finally {
            setSavingKey(null);
          }
        }}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0B1F3A]">
          Official Institution Details, Logo & Verified Statistics
        </h3>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="url"
            placeholder="Institution Logo / Crest URL (https://...) or Upload Logo"
            value={generalForm.heroImageUrl}
            onChange={(e) => setGeneralForm({ ...generalForm, heroImageUrl: e.target.value })}
            className="flex-1 min-w-[240px] px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4" />
            <span>{uploadingImageKey === 'general' ? 'Uploading...' : 'Upload Logo / Crest'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                void handleSiteImageUpload('general', e, (url) =>
                  setGeneralForm((p) => ({ ...p, heroImageUrl: url })),
                )
              }
              className="sr-only"
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Official EIIN Number"
            value={generalForm.eiin}
            onChange={(e) => setGeneralForm({ ...generalForm, eiin: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Established Year"
            value={generalForm.establishedYear}
            onChange={(e) => setGeneralForm({ ...generalForm, establishedYear: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Campus Address (EN)"
            value={generalForm.addressEn}
            onChange={(e) => setGeneralForm({ ...generalForm, addressEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="ক্যাম্পাসের ঠিকানা (বাংলা)"
            value={generalForm.addressBn}
            onChange={(e) => setGeneralForm({ ...generalForm, addressBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Official Phone"
            value={generalForm.phone}
            onChange={(e) => setGeneralForm({ ...generalForm, phone: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="email"
            placeholder="Official Email"
            value={generalForm.email}
            onChange={(e) => setGeneralForm({ ...generalForm, email: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Verified Student Count"
            value={generalForm.statStudents}
            onChange={(e) => setGeneralForm({ ...generalForm, statStudents: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Verified Teacher Count"
            value={generalForm.statTeachers}
            onChange={(e) => setGeneralForm({ ...generalForm, statTeachers: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Verified Academic Streams"
            value={generalForm.statDepartments}
            onChange={(e) => setGeneralForm({ ...generalForm, statDepartments: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Verified Board Exam Pass Rate"
            value={generalForm.statPassRate}
            onChange={(e) => setGeneralForm({ ...generalForm, statPassRate: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={generalForm.statsVerified}
            onChange={(e) => setGeneralForm({ ...generalForm, statsVerified: e.target.checked })}
          />
          <span>Publish Verified Statistics to Homepage</span>
        </label>
        <div>
          <button
            type="submit"
            disabled={savingKey === 'general' || uploadingImageKey === 'general'}
            className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
          >
            {savingKey === 'general' ? 'Saving...' : 'Save General Settings'}
          </button>
        </div>
      </form>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSavingKey('principal');
          try {
            await saveSiteSetting('principal', principalForm);
            await onRefresh();
            onFeedback("Principal's message and photo updated.");
          } catch (err) {
            onFeedback(err instanceof Error ? err.message : 'Failed to save message.', true);
          } finally {
            setSavingKey(null);
          }
        }}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0B1F3A]">Principal&apos;s Message & Photo</h3>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="url"
            placeholder="Principal Photo URL (https://...) or Upload Photo"
            value={principalForm.principalPhotoUrl}
            onChange={(e) => setPrincipalForm({ ...principalForm, principalPhotoUrl: e.target.value })}
            className="flex-1 min-w-[240px] px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4" />
            <span>{uploadingImageKey === 'principal' ? 'Uploading...' : 'Upload Principal Photo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                void handleSiteImageUpload('principal', e, (url) =>
                  setPrincipalForm((p) => ({ ...p, principalPhotoUrl: url })),
                )
              }
              className="sr-only"
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Principal Full Name (EN)"
            value={principalForm.principalNameEn}
            onChange={(e) => setPrincipalForm({ ...principalForm, principalNameEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="অধ্যক্ষের নাম (বাংলা)"
            value={principalForm.principalNameBn}
            onChange={(e) => setPrincipalForm({ ...principalForm, principalNameBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <textarea
          rows={4}
          placeholder="Message Body (English)"
          value={principalForm.bodyEn}
          onChange={(e) => setPrincipalForm({ ...principalForm, bodyEn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <textarea
          rows={4}
          placeholder="অধ্যক্ষের বাণী (বাংলা)"
          value={principalForm.bodyBn}
          onChange={(e) => setPrincipalForm({ ...principalForm, bodyBn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          disabled={savingKey === 'principal' || uploadingImageKey === 'principal'}
          className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          {savingKey === 'principal' ? 'Saving...' : 'Save Principal Message'}
        </button>
      </form>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSavingKey('about');
          try {
            await saveSiteSetting('about', aboutForm);
            await onRefresh();
            onFeedback('About Institution content and photo saved.');
          } catch (err) {
            onFeedback(err instanceof Error ? err.message : 'Failed to save About content.', true);
          } finally {
            setSavingKey(null);
          }
        }}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0B1F3A]">About Institution Content & Photo</h3>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="url"
            placeholder="About Page Campus Photo URL (https://...) or Upload Photo"
            value={aboutForm.heroImageUrl}
            onChange={(e) => setAboutForm({ ...aboutForm, heroImageUrl: e.target.value })}
            className="flex-1 min-w-[240px] px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 rounded-lg text-xs cursor-pointer hover:bg-slate-50">
            <Upload className="w-4 h-4" />
            <span>{uploadingImageKey === 'about' ? 'Uploading...' : 'Upload Campus Photo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                void handleSiteImageUpload('about', e, (url) =>
                  setAboutForm((p) => ({ ...p, heroImageUrl: url })),
                )
              }
              className="sr-only"
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Section Heading (EN)"
            value={aboutForm.titleEn}
            onChange={(e) => setAboutForm({ ...aboutForm, titleEn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="শিরোনাম (বাংলা)"
            value={aboutForm.titleBn}
            onChange={(e) => setAboutForm({ ...aboutForm, titleBn: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <textarea
          rows={4}
          placeholder="Institutional Overview (English)"
          value={aboutForm.bodyEn}
          onChange={(e) => setAboutForm({ ...aboutForm, bodyEn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <textarea
          rows={4}
          placeholder="প্রতিষ্ঠানের পরিচিতি (বাংলা)"
          value={aboutForm.bodyBn}
          onChange={(e) => setAboutForm({ ...aboutForm, bodyBn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          disabled={savingKey === 'about' || uploadingImageKey === 'about'}
          className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          {savingKey === 'about' ? 'Saving...' : 'Save About Content'}
        </button>
      </form>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSavingKey('history');
          try {
            await saveSiteSetting('history', historyForm);
            await onRefresh();
            onFeedback('Institution History saved.');
          } catch (err) {
            onFeedback(err instanceof Error ? err.message : 'Failed to save History content.', true);
          } finally {
            setSavingKey(null);
          }
        }}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0B1F3A]">History & Heritage</h3>
        <textarea
          rows={4}
          placeholder="Official History (English)"
          value={historyForm.bodyEn}
          onChange={(e) => setHistoryForm({ ...historyForm, bodyEn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <textarea
          rows={4}
          placeholder="প্রতিষ্ঠানের ইতিহাস (বাংলা)"
          value={historyForm.bodyBn}
          onChange={(e) => setHistoryForm({ ...historyForm, bodyBn: e.target.value })}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          disabled={savingKey === 'history'}
          className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          {savingKey === 'history' ? 'Saving...' : 'Save History Content'}
        </button>
      </form>
    </div>
  );
}
