import { Modal } from "antd";
import { Building2, Check, LoaderCircle, UserRoundCheck } from "lucide-react";
import type { BulkPlayerAction } from "../types";

interface BulkPlayerActionModalProps {
   action: BulkPlayerAction | null;
   affectedCount: number;
   isPending: boolean;
   canConfirm: boolean;
   onCancel: () => void;
   onConfirm: () => void;
}

const actions = {
   transfer: {
      icon: Building2,
      title: "Xác nhận thu chuyển khoản",
      description: "Đánh dấu đã thu qua chuyển khoản cho những người chưa đóng phí trong cả buổi.",
      countLabel: "Người chưa đóng phí",
      confirmLabel: "Xác nhận đã thu",
      tint: "bg-[var(--color-info-bg)] text-[#075AB3] dark:text-[#7BBEFF]",
      button: "bg-[#0068D7] enabled:hover:bg-[#0058B8]",
   },
   attendance: {
      icon: UserRoundCheck,
      title: "Xác nhận điểm danh",
      description: "Đánh dấu có mặt cho những người chưa được điểm danh trong cả buổi.",
      countLabel: "Người chưa có mặt",
      confirmLabel: "Xác nhận có mặt",
      tint: "bg-[var(--color-income-bg)] text-[#176536] dark:text-[#69E591]",
      button: "bg-[#18733C] enabled:hover:bg-[#125E30]",
   },
};

const BulkPlayerActionModal = ({ action, affectedCount, isPending, canConfirm, onCancel, onConfirm }: BulkPlayerActionModalProps) => {
   const { icon: ActionIcon, title, description, countLabel, confirmLabel, tint, button } = actions[action ?? "transfer"];
   const confirmDisabled = !canConfirm || isPending;

   return (
      <Modal
         open={action !== null}
         title={
            <div className="flex items-center gap-3.5">
               <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tint}`}>
                  <ActionIcon size={23} strokeWidth={2.2} aria-hidden="true" />
               </span>
               <h2 className="text-lg leading-tight font-extrabold text-[var(--text-primary)]">{title}</h2>
            </div>
         }
         width={400}
         centered
         closable={false}
         footer={null}
         keyboard={!isPending}
         mask={{ closable: !isPending }}
         onCancel={() => {
            if (!isPending) onCancel();
         }}
         classNames={{
            container: "rounded-3xl border border-[var(--border-card)]",
            header: "m-0! border-0! bg-transparent! p-0!",
            body: "bg-transparent! px-0! pt-3! pb-0!",
         }}
         styles={{ container: { padding: "20px" } }}
      >
         <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>

         <div className={`mb-5 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${tint}`}>
            <span className="text-sm font-semibold">{countLabel}</span>
            <strong className="text-xl leading-none font-extrabold tabular-nums">{affectedCount.toLocaleString("vi-VN")}</strong>
         </div>

         <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] gap-2.5">
            <button
               type="button"
               disabled={isPending}
               onClick={onCancel}
               className="min-h-11 cursor-pointer rounded-xl bg-[var(--bg-secondary)] px-3 py-2 text-sm font-bold text-[var(--text-primary)] transition-opacity enabled:hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tint-primary)] disabled:cursor-default disabled:opacity-50"
            >
               Hủy
            </button>
            <button
               type="button"
               disabled={confirmDisabled}
               onClick={onConfirm}
               className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tint-primary)] disabled:cursor-default disabled:opacity-60 ${button}`}
            >
               {isPending ? (
                  <LoaderCircle size={16} strokeWidth={2.4} aria-hidden="true" className="shrink-0 motion-safe:animate-spin" />
               ) : (
                  <Check size={16} strokeWidth={2.6} aria-hidden="true" className="shrink-0" />
               )}
               <span aria-live="polite">{isPending ? "Đang lưu…" : confirmLabel}</span>
            </button>
         </div>
      </Modal>
   );
};

export default BulkPlayerActionModal;
