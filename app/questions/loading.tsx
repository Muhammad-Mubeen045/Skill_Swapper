import s from "@/components/questions/board.module.css";
export default function Loading() {
  return (
    <main className={s.board} aria-busy="true">
      <p role="status">Loading discussion…</p>
    </main>
  );
}
