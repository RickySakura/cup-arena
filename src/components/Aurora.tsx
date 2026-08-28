/** 全站背景：主题色极光 + 网格 + 噪点，切换杯赛时颜色随之变化 */
export function Aurora() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-ink-0" />

      <div
        className="absolute -top-[22vh] left-1/2 h-[62vh] w-[125vw] -translate-x-1/2 rounded-full opacity-[0.55] blur-[130px] animate-aurora"
        style={{
          background: 'radial-gradient(50% 50% at 50% 50%, var(--accent-glow), transparent 70%)',
        }}
      />
      <div
        className="absolute -bottom-[25vh] -right-[15vw] h-[55vh] w-[70vw] rounded-full opacity-30 blur-[150px] animate-aurora [animation-delay:-9s]"
        style={{ background: 'radial-gradient(50% 50% at 50% 50%, var(--accent-2), transparent 70%)' }}
      />
      <div
        className="absolute -bottom-[30vh] -left-[20vw] h-[50vh] w-[60vw] rounded-full opacity-25 blur-[150px] animate-aurora [animation-delay:-15s]"
        style={{ background: 'radial-gradient(50% 50% at 50% 50%, var(--accent), transparent 72%)' }}
      />

      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-0/10 via-ink-0/60 to-ink-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,.55)_100%)]" />
    </div>
  );
}
