import React, { useEffect, useState } from 'react';
import { Save, ShieldAlert, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { College } from '../types';

export const ProfilePage: React.FC = () => {
  const { student, isDemoAuth, refreshProfile, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [colleges, setColleges] = useState<College[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: student?.name || '',
    collegeId: student?.collegeId || 1,
    department: student?.department || '',
    yearOfStudy: student?.yearOfStudy || '3rd Year',
  });

  useEffect(() => {
    api.getColleges().then(setColleges).catch(() => {});
  }, []);

  useEffect(() => {
    if (student) {
      setForm({
        name: student.name,
        collegeId: student.collegeId,
        department: student.department,
        yearOfStudy: student.yearOfStudy,
      });
    }
  }, [student]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile(form);
      await refreshProfile();
      toast('Profile updated successfully!');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-up">
      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-extrabold text-white"
            style={{ backgroundColor: student?.avatarColor || '#FC8019' }}
          >
            {(student?.name || 'N').charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-charcoal-900">{student?.name || 'Nithi'}</h1>
              {isDemoAuth && <span className="badge-demo">Demo Account</span>}
            </div>
            <p className="text-xs text-charcoal-500">{student?.email || 'nithi@campusbites.demo'}</p>
            <p className="mt-0.5 text-xs font-semibold text-brand-600">{student?.collegeName || 'ABC Engineering College'}</p>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/'); }} className="btn-secondary !py-2 text-xs">
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      {isDemoAuth && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>You are using a pre-seeded demo account (passwordless hackathon login). Standard registration uses BCrypt + JWT.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="card space-y-4 p-6">
        <h2 className="text-base font-extrabold text-charcoal-900">Edit Student Profile</h2>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">Full Name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">College</label>
          <select value={form.collegeId} onChange={(e) => setForm({ ...form, collegeId: Number(e.target.value) })} className="input-field">
            {colleges.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.city})</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">Department</label>
            <input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-charcoal-500">Year of Study</label>
            <select value={form.yearOfStudy} onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })} className="input-field">
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>4th Year</option>
              <option>Postgraduate</option>
              <option>Staff</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary !px-6 !py-2.5 text-sm">
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};
