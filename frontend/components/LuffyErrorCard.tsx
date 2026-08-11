import { AlertCircle } from "lucide-react";
import luffyImage from "@/assets/luffy-beijo-luffy.webp";

type LuffyErrorCardProps = {
  message: string;
  onClose: () => void;
};

export function LuffyErrorCard({ message, onClose }: LuffyErrorCardProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-5xl overflow-hidden rounded-[36px] border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-purple-50 shadow-2xl">
        <div className="grid gap-8 p-6 md:grid-cols-[420px,1fr] md:p-10">
          <img
            src={luffyImage.src}
            alt="BEIJO DA LUFFY"
            width={luffyImage.width}
            height={luffyImage.height}
            className="h-full min-h-[280px] w-full rounded-[28px] border border-white/70 object-cover shadow-md"
          />

          <div className="flex flex-col justify-center space-y-5">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4" />
              BEIJO DA LUFFY
            </div>

            <div className="space-y-3">
              <h3 className="text-3xl font-semibold text-slate-950 sm:text-4xl">
                Ops, ainda estamos em fase de testes.
              </h3>
              <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                Encontramos uma falhinha por aqui, mas seguimos ajustando tudo para o lançamento. Em breve vamos
                trazer uma interface melhor e uma experiência mais redondinha.
              </p>
            </div>

            <div className="rounded-3xl border border-rose-100 bg-white/80 p-5 text-sm text-rose-700 sm:text-base">
              <p className="font-semibold">Detalhe técnico</p>
              <p className="mt-2 leading-7">{message}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-fit rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Fechar aviso
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
