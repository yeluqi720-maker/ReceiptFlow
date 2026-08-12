import { FileSpreadsheet, Lock, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

export function TrustStrip() {
  return (
    <section className="mx-auto grid max-w-[1440px] gap-4 px-6 pb-12 sm:px-10 md:grid-cols-3 lg:px-14">
      <TrustItem
        icon={<ShieldCheck size={18} />}
        title="No account required"
        copy="Upload first, decide later. The email gate only appears at export."
      />
      <TrustItem
        icon={<Lock size={18} />}
        title="Temporary files"
        copy="Receipt files are used to create your spreadsheet, then deleted after processing."
      />
      <TrustItem
        icon={<FileSpreadsheet size={18} />}
        title="Spreadsheet first"
        copy="Export to CSV, Excel, or Google Sheets without accounting setup."
      />
    </section>
  );
}

function TrustItem({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) {
  return (
    <div className="rounded-[8px] border border-[#e4cba6] bg-[#fffdf8]/90 p-4">
      <div className="flex items-center gap-2 font-extrabold text-[#633f19]">
        {icon}
        {title}
      </div>
      <p className="mt-2 text-sm leading-6">{copy}</p>
    </div>
  );
}
