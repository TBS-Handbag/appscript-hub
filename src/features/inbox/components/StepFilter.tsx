import { stepColors } from "../sourceColors";
import { stepOf, type Notice, type Step } from "../notice";

// Các bước xử lý của nguồn kèm số tin đang ở mỗi bước; bấm để lọc, bấm lại để bỏ lọc.
export function StepFilter({ steps, notices, value, onSelect }: {
  steps: Step[];
  notices: Notice[]; // các tin chưa xử lý của nguồn
  value: string | null;
  onSelect: (status: string | null) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:border-b lg:border-border lg:p-3" role="group" aria-label="Lọc theo trạng thái">
      {steps.map(step => {
        const active = value === step.status;
        return (
          <button
            key={step.status}
            type="button"
            className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-10 lg:py-1 lg:text-xs ${active ? "border-current" : "border-transparent"}`}
            style={stepColors(step)}
            aria-pressed={active}
            onClick={() => onSelect(active ? null : step.status)}
          >
            {step.label}
            <span className="text-xl leading-none font-bold tabular-nums lg:text-base">{notices.filter(n => stepOf(n) === step).length}</span>
          </button>
        );
      })}
    </div>
  );
}
