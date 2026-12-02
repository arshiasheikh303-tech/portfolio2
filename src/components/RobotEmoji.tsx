/** The little animated 🤖 used as the chat icon: gently bobs, and does a happy wiggle every few seconds. */
export function RobotEmoji({ className = "" }: { className?: string }) {
  return (
    <span role="img" aria-label="Robot" className={`emoji-bob leading-none ${className}`}>
      <span className="emoji-wiggle">🤖</span>
    </span>
  );
}
