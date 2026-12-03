import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userApi } from "../../api/endpoints";
import { useAuth } from "../../store/authStore";
import AddressForm from "../shared/AddressForm";
import { Empty, ErrorText, Pill, btnOutline, btnPrimary } from "./ui";
import { label } from "../../utils/Format";

const MyAddresses = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null = closed, {} = new, address = edit

  const { data, isPending, error } = useQuery({ queryKey: ["addresses"], queryFn: userApi.addresses });
  const addresses = data?.addresses || [];

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["addresses"] });

  const save = useMutation({
    mutationFn: (body) => (editing?._id ? userApi.updateAddress(editing._id, body) : userApi.addAddress(body)),
    onSuccess: () => {
      refresh();
      setEditing(null);
    },
  });
  const makeDefault = useMutation({ mutationFn: (id) => userApi.setDefaultAddress(id), onSuccess: refresh });
  const remove = useMutation({ mutationFn: (id) => userApi.deleteAddress(id), onSuccess: refresh });

  const onDelete = (a) => {
    if (window.confirm("Delete this address?")) remove.mutate(a._id);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#1F2A8C]">Subscription addresses</h2>
        {!editing && addresses.length < 5 && (
          <button type="button" onClick={() => setEditing({})} className={btnPrimary}>+ Add address</button>
        )}
      </div>
      <p className="text-sm text-slate-500">These are for milk subscriptions (zone based). For normal orders you enter the address at checkout.</p>

      <ErrorText error={error || makeDefault.error || remove.error} />

      {editing && (
        <div className="rounded-2xl border border-emerald-100 bg-white p-5">
          <h3 className="mb-4 font-bold text-[#1F2A8C]">{editing._id ? "Edit address" : "New address"}</h3>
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
      )}

      {isPending && <p className="text-slate-500">Loading...</p>}
      {!isPending && !error && addresses.length === 0 && !editing && <Empty>No saved addresses yet.</Empty>}

      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((a) => (
          <article key={a._id} className="rounded-2xl border border-emerald-100 bg-white p-5 text-sm">
            <div className="flex items-center justify-between">
              <p className="font-bold text-[#1F2A8C]">{label(a.label)}</p>
              {a.isDefault && <Pill tone="green">Default</Pill>}
            </div>
            <p className="mt-2 font-medium">{a.fullName} · {a.phone}</p>
            <p className="text-slate-600">{[a.addressLine, a.area, a.zone?.name].filter(Boolean).join(", ")}</p>
            {a.landmark && <p className="text-slate-500">Landmark: {a.landmark}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setEditing(a)} className={btnOutline}>Edit</button>
              {!a.isDefault && (
                <button type="button" onClick={() => makeDefault.mutate(a._id)} disabled={makeDefault.isPending} className={btnOutline}>
                  Make default
                </button>
              )}
              <button type="button" onClick={() => onDelete(a)} disabled={remove.isPending} className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default MyAddresses;