import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  Plus,
  Home,
  Phone,
  Navigation,
  Pencil,
  Star,
  Trash2,
  Info,
  X,
} from "lucide-react";
import { userApi } from "../../api/endpoints";
import { useAuth } from "../../store/authStore";
import AddressForm from "../shared/AddressForm";
import { Empty, ErrorText, Pill, btnOutline, btnPrimary } from "./ui";
import { label } from "../../utils/Format";

const MyAddresses = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null = closed, {} = new, address = edit

  const { data, isPending, error } = useQuery({
    queryKey: ["addresses"],
    queryFn: userApi.addresses,
  });
  const addresses = data?.addresses || [];

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["addresses"] });

  const save = useMutation({
    mutationFn: (body) =>
      editing?._id
        ? userApi.updateAddress(editing._id, body)
        : userApi.addAddress(body),
    onSuccess: () => {
      refresh();
      setEditing(null);
    },
  });
  const makeDefault = useMutation({
    mutationFn: (id) => userApi.setDefaultAddress(id),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id) => userApi.deleteAddress(id),
    onSuccess: refresh,
  });

  const onDelete = (a) => {
    if (window.confirm("Delete this address?")) remove.mutate(a._id);
  };

  return (
    <div className="space-y-5">
      {/* ================= TOP HEADER CARD ================= */}
      <div className="rounded-3xl border border-emerald-100/90 bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(31,42,140,0.035)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#48AD3E]/12 text-[#48AD3E]">
              <MapPin className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl outfit-bold text-[#1F2A8C]">
                  Subscription addresses
                </h2>
                <span className="rounded-full bg-[#F7F4EB] px-2.5 py-0.5 text-xs font-bold text-[#1F2A8C]">
                  {addresses.length}/5
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Saved delivery spots for your daily milk subscriptions.
              </p>
            </div>
          </div>

          {!editing && addresses.length < 5 && (
            <button
              type="button"
              onClick={() => setEditing({})}
              className={`${btnPrimary} inline-flex items-center gap-1.5 rounded-full bg-[#48AD3E] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#48AD3E]/25 hover:bg-[#3d9634] cursor-pointer`}
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Add address</span>
            </button>
          )}
        </div>

        {/* Info Notice Banner */}
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[#F7F4EB] px-4 py-3 text-xs sm:text-[13px] text-[#1F2A8C]/85 leading-relaxed">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#48AD3E]" />
          <p>
            These are for milk subscriptions (zone based). For normal orders you
            enter the address at checkout.
          </p>
        </div>
      </div>

      <ErrorText error={error || makeDefault.error || remove.error} />

      {/* ================= ADD / EDIT ADDRESS FORM CARD ================= */}
      {editing && (
        <div className="overflow-hidden rounded-3xl border border-[#48AD3E]/30 bg-white shadow-[0_10px_30px_rgba(31,42,140,0.05)]">
          <div className="flex items-center justify-between border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1F2A8C] text-white">
                <MapPin className="h-4 w-4" />
              </div>
              <h3 className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">
                {editing._id ? "Edit address" : "New address"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close form"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-5 sm:p-6">
            <AddressForm
              key={editing._id || "new"}
              initial={editing._id ? editing : undefined}
              defaultName={user?.name}
              defaultPhone={user?.phone}
              saving={save.isPending}
              error={save.error}
              onSubmit={(body) => save.mutate(body)}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}

      {/* ================= LOADING SKELETON ================= */}
      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-3xl border border-emerald-100/80 bg-white p-5"
            >
              <div className="h-5 w-1/3 rounded bg-slate-100" />
              <div className="mt-4 h-4 w-2/3 rounded bg-slate-100" />
              <div className="mt-2 h-4 w-full rounded bg-slate-100" />
              <div className="mt-6 h-8 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {/* ================= EMPTY STATE ================= */}
      {!isPending && !error && addresses.length === 0 && !editing && (
        <div className="rounded-3xl border border-emerald-100/90 bg-white p-8 text-center shadow-2xs">
          <Empty>No saved addresses yet.</Empty>
        </div>
      )}

      {/* ================= SAVED ADDRESSES GRID ================= */}
      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((a) => (
          <article
            key={a._id}
            className={`group relative flex flex-col justify-between rounded-3xl border bg-white p-5 sm:p-6 text-sm transition-all duration-200 ${
              a.isDefault
                ? "border-[#48AD3E]/50 shadow-[0_10px_28px_rgba(72,173,62,0.08)] ring-1 ring-[#48AD3E]/20"
                : "border-emerald-100/90 shadow-[0_6px_20px_rgba(31,42,140,0.03)] hover:border-[#48AD3E]/40"
            }`}
          >
            <div>
              {/* Top Row: Label Badge & Default Pill */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      a.isDefault
                        ? "bg-[#48AD3E] text-white"
                        : "bg-[#F7F4EB] text-[#1F2A8C]"
                    }`}
                  >
                    <Home className="h-4 w-4 stroke-[2.2]" />
                  </div>
                  <p className="text-base outfit-bold text-[#1F2A8C]">
                    {label(a.label)}
                  </p>
                </div>

                {a.isDefault && <Pill tone="green">Default</Pill>}
              </div>

              {/* Recipient Name & Phone */}
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-[#1F2A8C]">
                <span>{a.fullName}</span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-[#48AD3E]" />
                  {a.phone}
                </span>
              </div>

              {/* Full Address Line */}
              <p className="mt-2 text-slate-600 leading-relaxed">
                {[a.addressLine, a.area, a.zone?.name]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              {/* Optional Landmark */}
              {a.landmark && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#F7F4EB] px-2.5 py-1 text-xs font-medium text-[#1F2A8C]/80">
                  <Navigation className="h-3 w-3 text-[#48AD3E] shrink-0" />
                  <span>Landmark: {a.landmark}</span>
                </p>
              )}
            </div>

            {/* Bottom Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setEditing(a)}
                className={`${btnOutline} inline-flex items-center gap-1.5 rounded-full border-slate-200 px-3.5 py-1.5 text-xs font-bold text-[#1F2A8C] hover:border-[#1F2A8C] hover:bg-[#1F2A8C] hover:text-white cursor-pointer`}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>

              {!a.isDefault && (
                <button
                  type="button"
                  onClick={() => makeDefault.mutate(a._id)}
                  disabled={makeDefault.isPending}
                  className={`${btnOutline} inline-flex items-center gap-1.5 rounded-full border-[#48AD3E]/30 px-3.5 py-1.5 text-xs font-bold text-[#48AD3E] hover:bg-[#48AD3E] hover:text-white disabled:opacity-50 cursor-pointer`}
                >
                  <Star className="h-3.5 w-3.5" />
                  <span>Make default</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onDelete(a)}
                disabled={remove.isPending}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default MyAddresses;