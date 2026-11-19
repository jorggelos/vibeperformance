import type { MonthlyPerformance } from "@/types/domain";

export interface EvolutionNotes {
  highlights: string[];
  attention: string[];
}

export function evolutionInsights(rows: MonthlyPerformance[]): EvolutionNotes {
  const highlights: string[] = [];
  const attention: string[] = [];

  if (rows.length < 2) {
    attention.push("Ainda não há meses suficientes para comparar a evolução deste atleta.");
    return { highlights, attention };
  }

  const ordered = [...rows].sort((a, b) => a.month.localeCompare(b.month));
  const last = ordered[ordered.length - 1];
  const previous = ordered[ordered.length - 2];
  if (!last || !previous) return { highlights, attention };

  const delta = last.performance - previous.performance;
  if (delta >= 2) {
    highlights.push(
      `O índice de performance subiu ${delta} ponto${delta > 1 ? "s" : ""} em relação ao mês anterior.`,
    );
  } else if (delta <= -2) {
    attention.push(`O índice de performance caiu ${Math.abs(delta)} pontos no último mês.`);
  } else {
    highlights.push("A performance do último mês ficou estável em relação ao mês anterior.");
  }

  if (last.offense >= 80) {
    highlights.push(`A efetividade ofensiva chegou a ${last.offense}, com boa conversão dos ataques em pontos.`);
  }
  if (last.offense >= last.defense + 8) {
    highlights.push(`O jogo ofensivo (${last.offense}) está à frente da eficiência defensiva (${last.defense}).`);
  }
  if (last.defense >= 84) {
    highlights.push(`A defesa sustentou o jogo: eficiência de ${last.defense} no último mês.`);
  }
  if (last.defense < 72) {
    attention.push(
      `A eficiência defensiva ficou em ${last.defense}. Recepção e cobertura de fundo merecem atenção no próximo bloco.`,
    );
  }
  if (last.consistency < 75) {
    attention.push(
      `A regularidade ficou em ${last.consistency}. A variação entre partidas pede um volume mais constante de treino.`,
    );
  } else {
    highlights.push(`A regularidade se manteve em ${last.consistency}, um sinal de jogo mais previsível para a dupla.`);
  }

  const recent = ordered.slice(-3);
  const prior = ordered.slice(-6, -3);
  if (recent.length === 3 && prior.length === 3) {
    const average = (list: MonthlyPerformance[]) =>
      Math.round(list.reduce((sum, row) => sum + row.performance, 0) / list.length);
    const diff = average(recent) - average(prior);
    if (diff >= 3) {
      highlights.push(`Nos últimos 3 meses a média ficou ${diff} pontos acima do trimestre anterior.`);
    }
    if (diff <= -3) {
      attention.push(`A média dos últimos 3 meses recuou ${Math.abs(diff)} pontos diante do trimestre anterior.`);
    }
  }

  return { highlights, attention };
}
