import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Bell, Palette, Shield, Crown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import GlassCard from '../components/GlassCard';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [notifications, setNotifications] = useState(user?.notifications || { email: true, push: false, weekly: true });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      const { data } = await authAPI.updateProfile({ name, notifications });
      if (data.success) {
        updateUser(data.user);
        toast.success('Profile updated!');
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed');
    } finally { setSavingProfile(false); }
  };

  const changePassword = async () => {
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSavingPass(true);
    try {
      const { data } = await authAPI.changePassword({
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      if (data.success) {
        toast.success('Password changed!');
        setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to change password');
    } finally { setSavingPass(false); }
  };

  const Toggle = ({ checked, onChange }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-all ${checked ? 'bg-neon-blue' : 'bg-white/10'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow ${checked ? 'translate-x-5' : ''}`} />
    </button>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-text-secondary text-sm mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <GlassCard hover={false}>
        <div className="flex items-center gap-3 mb-6">
          <User size={20} className="text-neon-blue" />
          <h3 className="font-semibold">Profile</h3>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-text-muted">{user?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 text-xs rounded-full bg-neon-blue/10 border border-neon-blue/20 text-neon-blue">
              <Crown size={10} /> {user?.subscription} plan
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-text-muted block mb-2">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="glass-input w-full px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-text-muted block mb-2">Email Address</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="glass-input w-full px-4 py-2.5 text-sm opacity-50 cursor-not-allowed"
            />
          </div>
          <button
            onClick={saveProfile}
            disabled={savingProfile}
            className="btn-neon px-6 py-2.5 text-sm flex items-center gap-2"
          >
            {savingProfile ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
            Save Profile
          </button>
        </div>
      </GlassCard>

      {/* Password */}
      <GlassCard hover={false}>
        <div className="flex items-center gap-3 mb-6">
          <Lock size={20} className="text-neon-purple" />
          <h3 className="font-semibold">Change Password</h3>
        </div>
        <div className="space-y-4">
          {['currentPassword', 'newPassword', 'confirmPassword'].map((field) => (
            <div key={field}>
              <label className="text-xs text-text-muted block mb-2">
                {field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm New Password'}
              </label>
              <input
                type="password"
                value={passForm[field]}
                onChange={e => setPassForm({ ...passForm, [field]: e.target.value })}
                className="glass-input w-full px-4 py-2.5 text-sm"
                placeholder="••••••••"
              />
            </div>
          ))}
          <button
            onClick={changePassword}
            disabled={savingPass}
            className="btn-neon px-6 py-2.5 text-sm flex items-center gap-2"
          >
            {savingPass ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
            Change Password
          </button>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard hover={false}>
        <div className="flex items-center gap-3 mb-6">
          <Bell size={20} className="text-neon-green" />
          <h3 className="font-semibold">Notifications</h3>
        </div>
        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive updates and analysis results via email' },
            { key: 'push', label: 'Push Notifications', desc: 'Browser push notifications for real-time updates' },
            { key: 'weekly', label: 'Weekly Digest', desc: 'Weekly summary of your resume performance' },
          ].map(n => (
            <div key={n.key} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">{n.label}</p>
                <p className="text-xs text-text-muted">{n.desc}</p>
              </div>
              <Toggle
                checked={notifications[n.key]}
                onChange={v => setNotifications(prev => ({ ...prev, [n.key]: v }))}
              />
            </div>
          ))}
          <button onClick={saveProfile} disabled={savingProfile} className="btn-outline px-6 py-2.5 text-sm">
            Save Preferences
          </button>
        </div>
      </GlassCard>

      {/* Subscription */}
      <GlassCard hover={false} glow>
        <div className="flex items-center gap-3 mb-4">
          <Crown size={20} className="text-yellow-400" />
          <h3 className="font-semibold">Subscription</h3>
          <span className="ml-auto px-2.5 py-0.5 text-xs rounded-full bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 capitalize">
            {user?.subscription}
          </span>
        </div>
        <p className="text-sm text-text-secondary mb-5">
          {user?.subscription === 'free'
            ? 'Upgrade to Pro for unlimited analyses, AI suggestions, and advanced job matching.'
            : 'You have access to all Pro features.'}
        </p>
        {user?.subscription === 'free' && (
          <button className="btn-neon px-6 py-2.5 text-sm flex items-center gap-2">
            <Crown size={16} /> Upgrade to Pro — $19/month
          </button>
        )}
      </GlassCard>
    </div>
  );
};

export default Settings;
