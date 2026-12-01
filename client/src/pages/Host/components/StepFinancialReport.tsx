import { motion } from "framer-motion";
import { Banknote, Building2, Check, ChevronDown, CircleHelp, UserCheck, UserMinus, Users, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { StepFinancialReportProps } from "../types";
import type { IPlayer } from "../../../api/services/session.api";
import stampIcon from "../../../assets/imgs/icons/stamp.png";
import { Image } from "antd";
import { expandPlayers, getRecordedPersonPayment } from "../../../utils/playerUtils";

const positiveTone = "bg-[var(--color-income-bg)] text-[#126B35] dark:text-[#70E895]";
const infoTone = "bg-[var(--tint-bg)] text-[#005DBB] dark:text-[#7CBCFF]";
const pendingTone = "bg-[var(--color-pending-bg)] text-[#825100] dark:text-[#FFD17B]";
const neutralTone = "bg-black/5 text-[var(--text-secondary)] dark:bg-white/8";

const attendanceStatus = {
   present: { label: "Có mặt", Icon: UserCheck, tone: positiveTone },
   absent: { label: "Vắng", Icon: UserMinus, tone: neutralTone },
   unknown: { label: "Chưa ghi nhận điểm danh", Icon: CircleHelp, tone: neutralTone },
};

const paymentStatus = {
   cash: { label: "Đã thu · Tiền mặt", Icon: Banknote, tone: infoTone },
   transfer: { label: "Đã thu · Chuyển khoản", Icon: Building2, tone: infoTone },
   unknown: { label: "Đã thu · Chưa rõ phương thức", Icon: Wallet, tone: infoTone },
   unpaid: { label: "Chưa thu", Icon: Wallet, tone: pendingTone },
};

const RosterStatus = ({ label, Icon, tone }: { label: string; Icon: LucideIcon; tone: string }) => (
   <span className={`inline-flex max-w-full items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold leading-4 ${tone}`}>
      <Icon size={12} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
      {label}
   </span>
);

const HistoryGuestRoster = ({ players }: { players: IPlayer[] }) => {
   const roster = expandPlayers(players).map(({ displayName, playerIdx, personIdx }) => {
      const player = players[playerIdx]!;
      return {
         key: `${player._id ?? playerIdx}-${personIdx}`,
         displayName,
         isGuest: personIdx > 0,
         payment: getRecordedPersonPayment(player, personIdx),
      };
   });
   const presentCount = roster.filter(({ payment }) => payment.isPresent).length;
   const paidCount = roster.filter(({ payment }) => payment.isPaid).length;

   return (
      <details className="group overflow-hidden rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)]">
         <summary className="flex list-none items-center gap-3 rounded-3xl px-4 py-4 cursor-pointer transition-colors hover:bg-[var(--bg-card-hover)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--tint-primary)] [&::-webkit-details-marker]:hidden">
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${infoTone}`}>
               <Users size={21} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
               <span className="block text-[15px] font-extrabold leading-5 tracking-tight text-[var(--text-primary)]">Danh sách vãng lai</span>
               <span className="mt-0.5 block text-xs font-medium tabular-nums text-[var(--text-secondary)]">{roster.length} người</span>
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)] group-open:bg-[var(--tint-bg)] group-open:text-[#005DBB] dark:group-open:text-[#7CBCFF]">
               <ChevronDown size={17} strokeWidth={2.25} aria-hidden="true" className="motion-safe:transition-transform group-open:rotate-180" />
            </span>
         </summary>

         {roster.length === 0 ? (
            <div className="mx-4 mb-4 flex items-center gap-3 rounded-2xl bg-[var(--bg-secondary)] px-3.5 py-4 text-sm font-medium text-[var(--text-secondary)]">
               <Users size={19} aria-hidden="true" className="shrink-0" />
               Buổi này chưa có người chơi vãng lai.
            </div>
         ) : (
            <div className="space-y-3 px-3 pb-3 sm:px-4 sm:pb-4">
               <div className="grid grid-cols-2 gap-2.5">
                  <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl px-3 py-2.5 ${positiveTone}`}>
                     <UserCheck size={15} aria-hidden="true" />
                     <span className="text-sm font-bold tabular-nums">{presentCount}/{roster.length}</span>
                     <span className="text-xs font-semibold">Có mặt</span>
                  </div>
                  <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl px-3 py-2.5 ${infoTone}`}>
                     <Wallet size={15} aria-hidden="true" />
                     <span className="text-sm font-bold tabular-nums">{paidCount}/{roster.length}</span>
                     <span className="text-xs font-semibold">Đã thu</span>
                  </div>
               </div>

               <ul role="list" className="divide-y divide-[var(--border-divider)] overflow-hidden rounded-2xl border border-[var(--border-divider)] bg-[var(--bg-system)]/40 dark:bg-white/3">
                  {roster.map(({ key, displayName, isGuest, payment }) => {
                     const attendance = payment.isPresent === undefined ? "unknown" : payment.isPresent ? "present" : "absent";
                     const paid = payment.isPaid ? (payment.paymentMethod ?? "unknown") : "unpaid";

                     return (
                        <li key={key} className="flex items-start gap-3 px-3 py-3.5">
                           <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold ${isGuest ? neutralTone : infoTone}`}>
                              {isGuest ? <Users size={15} /> : displayName.trim().charAt(0).toLocaleUpperCase("vi-VN")}
                           </span>
                           <div className="min-w-0 flex-1 space-y-1.5">
                              <p className="wrap-anywhere text-sm font-bold leading-5 text-[var(--text-primary)]">{displayName}</p>
                              <div className="flex flex-wrap gap-1.5">
                                 <RosterStatus {...attendanceStatus[attendance]} />
                                 <RosterStatus {...paymentStatus[paid]} />
                              </div>
                           </div>
                        </li>
                     );
                  })}
               </ul>
            </div>
         )}
      </details>
   );
};

const StepFinancialReport = ({ sessionData, notes, onFinish, isViewOnly }: StepFinancialReportProps) => {
   return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="space-y-5">
         {/* Progress */}
         <div className="space-y-1.5 px-1">
            <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-wider text-black/35 dark:text-white/35">
               <span>Bước 4/5</span>
               <span className="text-[#0A84FF]">80%</span>
            </div>
            <div className="h-2 w-full bg-black/6 dark:bg-white/6 rounded-full overflow-hidden">
               <div className="h-full bg-[#0A84FF] w-[80%] rounded-full" />
            </div>
         </div>

         {/* Top audited stats hero */}
         <div className="bg-white dark:bg-[#1C1C1E] border border-black/5 dark:border-white/6 rounded-3xl p-5 flex flex-col items-center justify-center text-center">
            <Image style={{ width: 60, height: 60, marginBottom: 15 }} src={stampIcon} preview={false} />
            <span className="font-sans text-[11px] font-bold text-black/35 dark:text-white/35 uppercase tracking-wider mb-1">Kết quả lợi nhuận</span>
            <h2
               className={`font-sans text-3xl font-extrabold tracking-tight ${sessionData.summary.profit >= 0 ? "text-[#30D158]" : "text-[#FF375F]"}`}
            >
               {sessionData.summary.profit >= 0 ? "+" : ""}
               {sessionData.summary.profit.toLocaleString("vi-VN")}đ
            </h2>
            <p className="font-sans text-xs font-semibold text-black/55 dark:text-white/55 mt-2 max-w-75">
               {sessionData.summary.profit >= 0
                  ? "Tuyệt vời! Buổi giao lưu đã có số dư tích lũy!"
                  : "Giá thuê sân và tiền cầu lớn hơn số tiền thu được."}
            </p>
         </div>

         {/* Detailed breakdown list */}
         <div className="bg-white dark:bg-[#1C1C1E] border border-black/5 dark:border-white/6 rounded-3xl p-4 space-y-4">
            <h3 className="font-sans text-[12px] font-bold text-black/35 dark:text-white/35 uppercase tracking-wider border-b border-black/6 dark:border-white/6 pb-2 mb-1 px-1">
               Chi tiết tài chính
            </h3>

            <div className="space-y-2 font-sans text-[15px] font-semibold text-black/55 dark:text-white/55 px-1 py-2">
               <div className="flex justify-between items-center">
                  <span>🏟️ Chi phí tiền sân:</span>
                  <span className="font-bold text-black dark:text-white">{sessionData.summary.courtCost.toLocaleString("vi-VN")}đ</span>
               </div>
               <div className="px-3 text-[12px] text-black/35 dark:text-white/35 font-bold border-l-2 border-[#0A84FF]/30">
                  {sessionData.court.name} • {sessionData.court.numberOfCourts} sân • {sessionData.court.hours} giờ
               </div>

               <div className="flex justify-between items-center mt-2.5">
                  <span>📦 Chi phí tiền cầu:</span>
                  <span className="font-bold text-black dark:text-white">{sessionData.summary.shuttleCost.toLocaleString("vi-VN")}đ</span>
               </div>
               <div className="px-3 text-[12px] text-black/35 dark:text-white/35 font-bold border-l-2 border-[#0A84FF]/30">
                  {sessionData.shuttle.name} • {sessionData.shuttle.usedQuantity} quả
               </div>

               <div className="h-px w-full bg-black/6 dark:bg-white/6 my-3" />

               <div className="flex justify-between items-center text-[#0A84FF]">
                  <span className="font-extrabold uppercase tracking-wide">Doanh thu thu được:</span>
                  <span className="font-extrabold text-sm">{sessionData.summary.totalRevenue.toLocaleString("vi-VN")}đ</span>
               </div>
               <div className="px-3 text-[12px] text-black/35 dark:text-white/35 font-bold border-l-2 border-[#30D158]/40 flex justify-between">
                  <span>
                     Tiền mặt: <span className="text-[#0A84FF]">{sessionData.summary.totalCash.toLocaleString("vi-VN")}đ</span>
                  </span>
                  <span>
                     Chuyển khoản: <span className="text-[#0A84FF]">{sessionData.summary.totalTransfer.toLocaleString("vi-VN")}đ</span>
                  </span>
               </div>

               {notes && (
                  <>
                     <div className="h-px w-full bg-black/6 dark:bg-white/6 my-3" />
                     <div>
                        <span className="font-extrabold text-[10px] text-black/35 dark:text-white/35 uppercase tracking-wider block mb-1">
                           Ghi chú thêm:
                        </span>
                        <p className="font-semibold text-black/55 dark:text-white/55 bg-black/4 dark:bg-white/4 rounded-xl p-3 border border-black/5 dark:border-white/6 leading-relaxed italic">
                           {notes}
                        </p>
                     </div>
                  </>
               )}
            </div>
         </div>

         {isViewOnly && <HistoryGuestRoster players={sessionData.players ?? []} />}

         {/* Sticky Bottom Actions */}
         <div className="pt-0">
            <button
               onClick={onFinish}
               className="w-full h-13 bg-[#0A84FF] text-white rounded-2xl font-sans text-[13px] font-bold flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-[0.98] transition-transform select-none cursor-pointer"
            >
               {isViewOnly ? "Quay lại Lịch sử" : "Hoàn tất & Lưu Buổi Host"}
               <Check size={14} strokeWidth={2.5} className="ml-0.5" />
            </button>
         </div>
      </motion.div>
   );
};

export default StepFinancialReport;
