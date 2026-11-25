export const COURT_LENGTH_M = 18;
export const COURT_WIDTH_M = 9;
export const THREE_METER = 3;

export const COURT_FRAME = { x: 24, y: 28, width: 312, height: 156, viewWidth: 360, viewHeight: 230 };

/** Each half is 9 m. Three meters from the net is one third of a half. */
export const THREE_M_OFFSET = (THREE_METER / (COURT_LENGTH_M / 2)) * 50;

export type CourtSide = "A" | "B";
export type CourtLine = "attack" | "defense";

export function mapX(value: number) {
  return COURT_FRAME.x + (value / 100) * COURT_FRAME.width;
}

export function mapY(value: number) {
  return COURT_FRAME.y + (value / 100) * COURT_FRAME.height;
}

export function linePercent(side: CourtSide) {
  return side === "A" ? 50 - THREE_M_OFFSET : 50 + THREE_M_OFFSET;
}

export function oppositeSide(side: CourtSide): CourtSide {
  return side === "A" ? "B" : "A";
}

export function lineSide(line: CourtLine, attackSide: CourtSide): CourtSide {
  return line === "attack" ? attackSide : oppositeSide(attackSide);
}

export function inThreeMeterStrip(x: number) {
  if (x < 0 || x > 100) return false;
  const attack = linePercent("A");
  const defense = linePercent("B");
  return (x >= attack && x <= 50) || (x >= 50 && x <= defense);
}

export function zoneName(x: number, attackSide: CourtSide) {
  const attackLine = linePercent(attackSide);
  const defenseLine = linePercent(oppositeSide(attackSide));
  if (Math.abs(x - attackLine) <= 2.4) return "Na linha de 3 do ataque";
  if (Math.abs(x - defenseLine) <= 2.4) return "Na linha de 3 da defesa";
  const attacking = attackSide === "A" ? x < 50 : x > 50;
  if (attacking) {
    const inStrip = attackSide === "A" ? x > attackLine && x < 50 : x < attackLine && x > 50;
    return inStrip ? "Faixa dos 3 m · ataque" : "Fundo do ataque";
  }
  const inStrip = attackSide === "A" ? x < defenseLine && x > 50 : x > defenseLine && x < 50;
  return inStrip ? "Faixa dos 3 m · defesa" : "Fundo da defesa";
}

export function formatCourtPoint(x: number, y: number) {
  const along = ((x / 100) * COURT_LENGTH_M).toFixed(1).replace(".", ",");
  const across = ((y / 100) * COURT_WIDTH_M).toFixed(1).replace(".", ",");
  return `${along} m do fundo A · ${across} m da lateral`;
}

export const LINE_NOTE: Record<CourtLine, string> = {
  attack:
    "O chute sai com o atleta atrás desta linha. A faixa entre ela e a rede serve para construir e para a curtinha, não para finalizar.",
  defense:
    "A defesa se divide nesta linha: um jogador lê a curtinha na faixa dos 3 m e o outro cobre o fundo, a diagonal e a paralela.",
};

export function courtPointFromEvent(svg: SVGSVGElement, clientX: number, clientY: number) {
  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const local = point.matrixTransform(matrix.inverse());
  const x = ((local.x - COURT_FRAME.x) / COURT_FRAME.width) * 100;
  const y = ((local.y - COURT_FRAME.y) / COURT_FRAME.height) * 100;
  if (x < 0 || x > 100 || y < 0 || y > 100) return null;
  return { x, y };
}
