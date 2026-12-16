import { Frame } from "@/components/questions/Common";
import s from "@/components/questions/board.module.css";

export default function Loading() {
  return (
    <Frame>
      <section className={s.panel} role="status" aria-busy="true">
        <span className={s.kicker}>Community</span>
        <h2>Loading questions…</h2>
        <progress aria-label="Loading questions" />
      </section>
    </Frame>
  );
}
