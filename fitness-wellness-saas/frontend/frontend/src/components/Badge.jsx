const TONES = {
  active: "bg-sage-soft text-sage border-sage",
  paid: "bg-sage-soft text-sage border-sage",
  attended: "bg-sage-soft text-sage border-sage",
  booked: "bg-sage-soft text-sage border-sage",
  pending: "bg-[#FCF1D6] text-chalk-dark border-chalk",
  inactive: "bg-[#F3EFE3] text-ink2 border-line",
  expired: "bg-[#F3EFE3] text-ink2 border-line",
  cancelled: "bg-[#FBE7DF] text-coral border-coral",
  failed: "bg-[#FBE7DF] text-coral border-coral",
};

export default function Badge({ children }) {
  const key = String(children || "").toLowerCase();
  const tone = TONES[key] || "bg-[#F3EFE3] text-ink2 border-line";
  return <span className={`badge ${tone}`}>{children}</span>;
}
