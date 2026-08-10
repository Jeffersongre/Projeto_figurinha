import { AlertCircle } from "lucide-react";

type LuffyErrorCardProps = {
  message: string;
};

export function LuffyErrorCard({ message }: LuffyErrorCardProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-purple-50 shadow-soft">
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-4">
          <img
            src="/luffy-beijinho.png"
            alt="LUFFY mandando um beijinho"
            className="h-24 w-24 rounded-3xl border border-white/70 object-cover shadow-md"
          />
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-rose-700">
              <AlertCircle className="h-3.5 w-3.5" />
              Um beijinho da LUFFY
            </div>
            <h3 className="text-lg font-semibold text-slate-900">Ops, ainda estamos em fase de testes.</h3>
            <p className="text-sm leading-6 text-slate-600">
              Encontramos uma falhinha por aqui, mas seguimos ajustando tudo para o lançamento. Em breve vamos
              trazer uma interface ainda melhor e uma experiência mais redondinha.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-rose-100 bg-white/80 p-4 text-sm text-rose-700">
          <p className="font-medium">Detalhe técnico</p>
          <p className="mt-1 leading-6">{message}</p>
        </div>
      </div>
    </div>
  );
}
