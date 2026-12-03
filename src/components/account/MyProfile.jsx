import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { userApi } from "../../api/endpoints";
import { getFieldErrors } from "../../api/axios";
import { useAuth } from "../../store/authStore";
import { ErrorText, btnPrimary, inputClass } from "./ui";

const MyProfile = () => {
  const { user, fetchMe } = useAuth();

  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [profileSaved, setProfileSaved] = useState(false);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [pwSaved, setPwSaved] = useState(false);

  const saveProfile = useMutation({
    mutationFn: () => userApi.updateMe({ name: profile.name.trim(), email: profile.email.trim() }),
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
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setProfileSaved(false);
          saveProfile.mutate();
        }}
        className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-5"
        noValidate
      >
        <h2 className="font-bold text-[#1F2A8C]">Profile</h2>
        <ErrorText error={saveProfile.error} />

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Phone number</label>
          <input value={user?.phone || ""} disabled className={`${inputClass} bg-slate-50 text-slate-500`} />
          <p className="mt-1 text-xs text-slate-500">Your phone number is your login. It cannot be changed here.</p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
          <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={inputClass} required />
          {profileErrors.name && <p className="mt-1 text-xs text-red-600">{profileErrors.name}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={inputClass} />
          {profileErrors.email && <p className="mt-1 text-xs text-red-600">{profileErrors.email}</p>}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saveProfile.isPending} className={btnPrimary}>
            {saveProfile.isPending ? "Saving..." : "Save profile"}
          </button>
          {profileSaved && <span className="text-sm text-emerald-700">Saved</span>}
        </div>
      </form>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPwSaved(false);
          changePw.mutate();
        }}
        className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-5"
        noValidate
      >
        <h2 className="font-bold text-[#1F2A8C]">Change password</h2>
        <ErrorText error={changePw.error} />

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Current password</label>
          <input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className={inputClass} required />
          {pwErrors.currentPassword && <p className="mt-1 text-xs text-red-600">{pwErrors.currentPassword}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">New password</label>
          <input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className={inputClass} required />
          <p className="mt-1 text-xs text-slate-500">At least 6 characters</p>
          {pwErrors.newPassword && <p className="mt-1 text-xs text-red-600">{pwErrors.newPassword}</p>}
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={changePw.isPending} className={btnPrimary}>
            {changePw.isPending ? "Saving..." : "Change password"}
          </button>
          {pwSaved && <span className="text-sm text-emerald-700">Password changed</span>}
        </div>
      </form>
    </div>
  );
};

export default MyProfile;