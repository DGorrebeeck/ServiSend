import { useState } from "react";
import { useI18n } from "../../hooks/useI18n";
import { useTeam, useInviteUser } from "../../hooks/useBusinessData";

const ROLE_COLORS: Record<string, string> = {
  owner: "bg-purple-100 text-purple-700",
  admin: "bg-blue-100 text-blue-700",
  tech:  "bg-green-100 text-green-700",
};

export default function TeamPage() {
  const { t } = useI18n();
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [invited, setInvited] = useState(false);

  const { data: team = [], isLoading } = useTeam();
  const invite = useInviteUser();

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    await invite.mutateAsync(email);
    setInvited(true);
    setEmail("");
  }

  const joined = team.filter((u) => u.joined_at);
  const pending = team.filter((u) => !u.joined_at);

  const roleLabel = (role: string) => {
    if (role === "owner") return t("team_role_owner");
    if (role === "admin") return t("team_role_admin");
    return t("team_role_tech");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("team_title")}</h1>
        <button
          onClick={() => { setShowInvite(true); setInvited(false); }}
          className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700"
        >
          + {t("team_invite")}
        </button>
      </div>

      {/* Seat usage */}
      <div className="bg-brand-50 border border-brand-100 rounded-xl px-4 py-3 text-sm text-brand-700">
        {t("team_seats")}: <strong>{team.length}</strong> active members
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} />)}</div>
      ) : (
        <>
          {/* Active members */}
          {joined.length > 0 && (
            <div className="space-y-2">
              {joined.map((u) => (
                <div key={u.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{u.name}</p>
                    <p className="text-sm text-gray-500">{u.email}</p>
                    {u.joined_at && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {t("team_joined")} {new Date(u.joined_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ROLE_COLORS[u.role] ?? "bg-gray-100 text-gray-600"}`}>
                    {roleLabel(u.role)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Pending invites */}
          {pending.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase">{t("team_pending")}</p>
              {pending.map((u) => (
                <div key={u.id} className="bg-gray-50 rounded-xl p-4 border border-dashed border-gray-200 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{u.email}</p>
                    {u.invited_at && (
                      <p className="text-xs text-gray-400">
                        Invited {new Date(u.invited_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full font-medium">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Invite modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowInvite(false)} />
          <div className="relative bg-white rounded-t-2xl sm:rounded-2xl p-6 w-full sm:max-w-sm shadow-xl">
            <button onClick={() => setShowInvite(false)} className="absolute top-4 right-4 text-gray-400 text-xl">✕</button>
            <h2 className="text-lg font-bold mb-4">{t("team_invite")}</h2>
            {invited ? (
              <p className="text-green-600 font-medium text-center py-4">✅ Invitation sent!</p>
            ) : (
              <form onSubmit={handleInvite} className="space-y-3">
                <input
                  required type="email"
                  placeholder={t("team_invite_email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="submit"
                  disabled={invite.isPending}
                  className="w-full bg-brand-600 text-white rounded-lg py-2 font-medium disabled:opacity-50"
                >
                  {invite.isPending ? t("loading") : t("team_invite_send")}
                </button>
                {invite.isError && <p className="text-red-500 text-sm text-center">{t("error")}</p>}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Skeleton() {
  return <div className="h-16 bg-gray-100 rounded-xl animate-pulse" />;
}
