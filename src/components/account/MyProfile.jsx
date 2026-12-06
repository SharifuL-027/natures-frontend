import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  User,
  Phone,
  Mail,
  Lock,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Save,
  Info,
} from "lucide-react";
import { userApi } from "../../api/endpoints";
import { getFieldErrors } from "../../api/axios";
import { useAuth } from "../../store/authStore";
import { ErrorText, btnPrimary, inputClass } from "./ui";

const MyProfile = () => {
  const { user, fetchMe } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [profileSaved, setProfileSaved] = useState(false);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [pwSaved, setPwSaved] = useState(false);

  const saveProfile = useMutation({
    mutationFn: () =>
      userApi.updateMe({
        name: profile.name.trim(),
        email: profile.email.trim(),
      }),
    onSuccess: async () => {
      await fetchMe(); // refresh the user in the app (navbar name etc.)
      setProfileSaved(true);
    },
  });

  const changePw = useMutation({
    mutationFn: () => userApi.changePassword(pw.currentPassword, pw.newPassword),
    onSuccess: () => {
      setPw({ currentPassword: "", newPassword: "" });
      setPwSaved(true);
    },
  });

  const profileErrors = getFieldErrors(saveProfile.error || {});
  const pwErrors = getFieldErrors(changePw.error || {});

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* ================= PERSONAL PROFILE CARD ================= */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setProfileSaved(false);
          saveProfile.mutate();
        }}
        className="flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_6px_24px_rgba(31,42,140,0.035)]"
        noValidate
      >
        <div>
          {/* Card Header */}
          <div className="flex items-center gap-3.5 border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4 sm:px-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#48AD3E]/12 text-[#48AD3E]">
              <User className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-lg outfit-bold text-[#1F2A8C]">Profile</h2>
              <p className="text-xs text-slate-500">
                Update your personal name and contact email
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4 p-5 sm:p-6">
            <ErrorText error={saveProfile.error} />

            {/* Phone Number (Locked) */}
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs sm:text-sm font-bold text-[#1F2A8C]">
                <span>Phone number</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4EB] px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                  <Lock className="h-3 w-3 text-[#48AD3E]" />
                  <span>Login ID</span>
                </span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={user?.phone || ""}
                  disabled
                  className={`${inputClass} pl-10 bg-[#F7F4EB]/60 text-slate-500 cursor-not-allowed`}
                />
              </div>
              <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
                <span>
                  Your phone number is your login. It cannot be changed here.
                </span>
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#48AD3E]" />
                <input
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  className={`${inputClass} pl-10`}
                  required
                />
              </div>
              {profileErrors.name && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {profileErrors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#48AD3E]" />
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className={`${inputClass} pl-10`}
                />
              </div>
              {profileErrors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {profileErrors.email}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
          <button
            type="submit"
            disabled={saveProfile.isPending}
            className={`${btnPrimary} inline-flex items-center gap-2 rounded-full bg-[#48AD3E] px-6 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#48AD3E]/25 hover:bg-[#3d9634] disabled:opacity-60 cursor-pointer`}
          >
            <Save className="h-4 w-4" />
            <span>
              {saveProfile.isPending ? "Saving..." : "Save profile"}
            </span>
          </button>

          {profileSaved && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#48AD3E]/12 px-3.5 py-1.5 text-xs font-bold text-[#48AD3E]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Saved</span>
            </span>
          )}
        </div>
      </form>

      {/* ================= SECURITY & PASSWORD CARD ================= */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPwSaved(false);
          changePw.mutate();
        }}
        className="flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_6px_24px_rgba(31,42,140,0.035)]"
        noValidate
      >
        <div>
          {/* Card Header */}
          <div className="flex items-center gap-3.5 border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4 sm:px-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1F2A8C]/10 text-[#1F2A8C]">
              <ShieldCheck className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-lg outfit-bold text-[#1F2A8C]">
                Change password
              </h2>
              <p className="text-xs text-slate-500">
                Keep your account secure with a strong password
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4 p-5 sm:p-6">
            <ErrorText error={changePw.error} />

            {/* Current Password */}
            <div>
              <label className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                Current password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F2A8C]/60" />
                <input
                  type="password"
                  autoComplete="current-password"
                  value={pw.currentPassword}
                  onChange={(e) =>
                    setPw({ ...pw, currentPassword: e.target.value })
                  }
                  className={`${inputClass} pl-10`}
                  required
                />
              </div>
              {pwErrors.currentPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {pwErrors.currentPassword}
                </p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                New password
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#48AD3E]" />
                <input
                  type="password"
                  autoComplete="new-password"
                  value={pw.newPassword}
                  onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                  className={`${inputClass} pl-10`}
                  required
                />
              </div>
              <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
                <span>At least 6 characters</span>
              </p>
              {pwErrors.newPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {pwErrors.newPassword}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-6">
          <button
            type="submit"
            disabled={changePw.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-[#1F2A8C] px-6 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#1F2A8C]/20 transition hover:bg-[#48AD3E] disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="h-4 w-4" />
            <span>
              {changePw.isPending ? "Saving..." : "Change password"}
            </span>
          </button>

          {pwSaved && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#48AD3E]/12 px-3.5 py-1.5 text-xs font-bold text-[#48AD3E]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Password changed</span>
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

export default MyProfile;