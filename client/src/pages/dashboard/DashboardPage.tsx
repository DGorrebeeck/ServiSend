import { useAuthStore } from "../../store/auth";

export default function DashboardPage() {
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-brand-600 text-white px-4 py-4 flex items-center justify-between">
        <span className="font-bold text-lg">ServiSend</span>
        <button onClick={signOut} className="text-sm underline">
          Salir
        </button>
      </header>
      <main className="max-w-2xl mx-auto p-4 mt-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Dashboard</h2>
        <p className="text-gray-500 text-sm">
          Bienvenido. Aquí verás tus trabajos, clientes y mensajes.
        </p>
      </main>
    </div>
  );
}
