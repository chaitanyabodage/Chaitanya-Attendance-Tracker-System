export default function AmbientBackground() {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <div className="ambient-wash absolute -inset-1/4" />
      <div className="ambient-orb ambient-orb--sapphire" />
      <div className="ambient-orb ambient-orb--gold" />
      <div className="ambient-orb ambient-orb--amethyst" />
      <div className="ambient-orb ambient-orb--emerald" />
    </div>
  );
}
