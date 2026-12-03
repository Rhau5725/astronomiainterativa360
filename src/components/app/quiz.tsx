"use client";

import { Check, ChevronLeft, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useHash } from "@/lib/hash";
import { CATEGORIES, LEVELS, type Level } from "@/lib/quiz/questions";
import { buildQuiz, mastered, parseAttempts, type Question } from "@/lib/quiz/quiz";
import { QUIZZES, saveAttempt, useRaw } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Chips } from "@/components/sim/ui";

const levelName = (level: Level | 0) => (level === 0 ? "Todos os níveis" : LEVELS[level]);

function Run({ cat, level, onExit, onRetry }: { cat: string; level: Level | 0; onExit: () => void; onRetry: () => void }) {
  const [questions] = useState<Question[]>(() => buildQuiz(cat, level));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const done = index >= questions.length;
  const correct = questions.filter((q, i) => answers[i] === q.answer);

  const next = () => {
    if (index + 1 === questions.length) {
      saveAttempt({ cat, level, score: correct.length, total: questions.length, correct: correct.map((q) => q.id), at: new Date().toISOString() });
    }
    setPicked(null);
    setIndex(index + 1);
  };

  if (done) {
    const percent = Math.round((correct.length / questions.length) * 100);
    const wrong = questions.filter((q, i) => answers[i] !== q.answer);
    return (
      <div className="space-y-4">
        <Card className="text-center">
          <p className="text-sm text-muted">Resultado</p>
          <p className="font-display text-4xl font-semibold text-primary-2">{correct.length} de {questions.length}</p>
          <p className="mt-1">{percent}% de acertos · {percent === 100 ? "Perfeito!" : percent >= 70 ? "Muito bem!" : "Revise e tente de novo."}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button type="button" onClick={onRetry}><RotateCcw className="size-4" aria-hidden /> Refazer</Button>
            <Button type="button" variant="outline" onClick={onExit}>Outro desafio</Button>
          </div>
        </Card>
        {wrong.length > 0 && (
          <Card>
            <h2 className="mb-2 text-lg font-semibold">Para revisar</h2>
            <ul className="space-y-3">
              {wrong.map((q) => (
                <li key={q.id} className="text-sm">
                  <p className="font-semibold">{q.text}</p>
                  <p className="text-accent">Resposta: {q.answer}</p>
                  <p className="text-muted">{q.explanation}</p>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    );
  }

  const q = questions[index];
  return (
    <div className="space-y-3">
      <button type="button" onClick={onExit} className="inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm text-muted hover:text-text">
        <ChevronLeft className="size-4" aria-hidden /> Sair do desafio
      </button>
      <div className="flex justify-between text-sm text-muted">
        <span>Pergunta {index + 1} de {questions.length} · {LEVELS[q.level]}</span>
        <span>Acertos: {correct.length}</span>
      </div>
      <div className="h-2 rounded-full bg-bg-2"><div className="h-2 rounded-full bg-primary" style={{ width: `${(index / questions.length) * 100}%` }} /></div>
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">{q.text}</h2>
        <ul className="space-y-2">
          {q.options.map((option) => {
            const right = picked !== null && option === q.answer;
            const mine = picked === option && !right;
            return (
              <li key={option}>
                <button type="button" disabled={picked !== null} onClick={() => { setPicked(option); setAnswers([...answers, option]); }}
                  className={cn("flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-line px-4 py-2 text-left disabled:cursor-default",
                    right && "border-emerald-400 bg-emerald-400/10", mine && "border-danger bg-red-400/10")}>
                  {option}
                  {right && <Check className="size-5 shrink-0 text-emerald-400" aria-label="correta" />}
                  {mine && <X className="size-5 shrink-0 text-danger" aria-label="errada" />}
                </button>
              </li>
            );
          })}
        </ul>
        <div aria-live="polite">
          {picked !== null && (
            <div className="space-y-3">
              <p><strong>{picked === q.answer ? "Certo!" : "Não foi dessa vez."}</strong> <span className="text-muted">{q.explanation}</span></p>
              <Button type="button" className="w-full sm:w-auto" onClick={next}>{index + 1 === questions.length ? "Ver resultado" : "Próxima"}</Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export function Quizzes() {
  const [hash, setHash] = useHash();
  const [level, setLevel] = useState<"0" | "1" | "2" | "3">("1");
  const [running, setRunning] = useState<{ cat: string; level: Level | 0; run: number } | null>(null);
  const attempts = parseAttempts(useRaw(QUIZZES));
  const category = CATEGORIES.find((c) => c.id === hash) ?? null;

  if (running) {
    return <Run key={running.run} {...running} onExit={() => setRunning(null)} onRetry={() => setRunning({ ...running, run: running.run + 1 })} />;
  }

  const total = CATEGORIES.reduce((sum, c) => sum + c.rows.length, 0);
  const learned = CATEGORIES.reduce((sum, c) => sum + mastered(attempts, c.id), 0);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{total} perguntas · você já acertou {learned} diferentes · {attempts.length} desafios concluídos</p>
      <Chips label="Nível de dificuldade" value={level} onChange={setLevel} options={[["1", "Fácil"], ["2", "Médio"], ["3", "Difícil"], ["0", "Todos"]]} />
      <ul className="grid gap-3 sm:grid-cols-2">
        {CATEGORIES.map((c) => {
          const done = mastered(attempts, c.id);
          return (
            <li key={c.id}>
              <Card className={cn("space-y-2 p-4", category?.id === c.id && "border-primary-2")}>
                <div className="flex justify-between gap-2"><h2 className="font-semibold">{c.name}</h2><span className="text-sm text-muted">{done}/{c.rows.length}</span></div>
                <div className="h-2 rounded-full bg-bg" role="progressbar" aria-label={c.name} aria-valuemin={0} aria-valuemax={c.rows.length} aria-valuenow={done}>
                  <div className="h-2 rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${(done / c.rows.length) * 100}%` }} />
                </div>
                <Button type="button" variant="outline" className="w-full" aria-label={`Começar desafio: ${c.name}`}
                  onClick={() => { setHash(c.id); setRunning({ cat: c.id, level: Number(level) as Level | 0, run: 0 }); }}>
                  Começar ({level === "0" ? c.rows.length : c.rows.filter((r) => r[0] === Number(level)).length} perguntas)
                </Button>
              </Card>
            </li>
          );
        })}
      </ul>

      <Card>
        <h2 className="mb-2 text-lg font-semibold">Histórico</h2>
        {attempts.length === 0 ? <p className="text-sm text-muted">Nenhum desafio concluído ainda.</p> : (
          <ul className="space-y-1">
            {[...attempts].reverse().slice(0, 10).map((a) => (
              <li key={a.at} className="flex justify-between gap-3 border-b border-line py-2 text-sm last:border-0">
                <span>{CATEGORIES.find((c) => c.id === a.cat)?.name ?? a.cat} <span className="text-muted">· {levelName(a.level)}</span></span>
                <span className="shrink-0 tabular-nums">{a.score}/{a.total} · {new Date(a.at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
