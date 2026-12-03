/**
 * Fonte única de valores comerciais do ScribIA (pacote por evento, upsell, piloto, pagamento e renovação).
 * Todas as páginas e o simulador de preço devem ler deste arquivo — nenhum valor monetário direto em componentes.
 * Decisões fechadas em 09/11/2026 (responsável: Sabrina Lins Seibert).
 *
 * ATUALIZAÇÃO EM 03/12/2026: o sistema de faixas fixas (até 100 / 101-250 / 251-500 / 501-1.000 /
 * acima de 1.000 "a negociar") foi eliminado. O pacote por evento agora é só R$25,00 por participante,
 * com piso de R$500,00, sem teto e sem faixa negociada em nenhum porte — decisão da Sabrina.
 */

export const PRICING_EFFECTIVE_DATE = "2026-12-03";

/** Reajustes de valor exigem aviso prévio de 30 dias e não afetam negociações já em curso. */
export const PRICE_UPDATE_NOTICE_DAYS = 30;

/** Preço do pacote por evento: R$25,00 por participante, sem faixas e sem teto. */
export const PRICE_PER_PARTICIPANT = 25;

/** Piso do pacote por evento, para não cobrar menos que isso nem de eventos minúsculos. */
export const MIN_PACKAGE_PRICE = 500;

/** Preço real do pacote para N participantes: participantes × PRICE_PER_PARTICIPANT, com piso em MIN_PACKAGE_PRICE. */
export function getPackagePrice(participants: number): number {
  return Math.max(participants * PRICE_PER_PARTICIPANT, MIN_PACKAGE_PRICE);
}

export const PAYMENT_SCHEDULE = {
  signingPercent: 30,
  beforeEventPercent: 70,
  beforeEventDays: 15,
};

/** Prazo real de urgência: contratação até 15 dias antes do evento. */
export const CONTRACT_DEADLINE_DAYS = 15;

// TODO(confirmar): se a contratação ocorrer exatamente no limite de 15 dias antes do evento, o pagamento
// vira 100% à vista na assinatura. Ainda não confirmado por Sabrina (plano de 09/11/2026, seção 2.2).

/**
 * Captação de áudio: por padrão é feita pela equipe do próprio evento (ou qualquer pessoa autorizada),
 * gravando no celular e enviando o arquivo — sem custo adicional, em qualquer UF. Vale tanto para o
 * pacote por evento quanto para o upsell no ingresso (decisão de 10/11/2026).
 *
 * Se o organizador preferir que a equipe do ScribIA faça a captação, isso é um serviço à parte, cotado
 * na proposta com a fórmula abaixo (decisão de 10/11/2026) — não é um valor incluso automaticamente.
 */
export const TEAM_AUDIO_CAPTURE = {
  firstRoomPerDay: 800,
  additionalRoomPerDay: 500,
};

/** Valor do serviço de captação de áudio pela equipe do ScribIA (opcional, cotado à parte na proposta). */
export function getTeamAudioCaptureCost(rooms: number, days: number): number {
  if (rooms < 1 || days < 1) return 0;
  const perDay = TEAM_AUDIO_CAPTURE.firstRoomPerDay + Math.max(0, rooms - 1) * TEAM_AUDIO_CAPTURE.additionalRoomPerDay;
  return perDay * days;
}

export const UPSELL = {
  perTicket: 30,
  minPerRoom: 1000,
  /** Cobrado do organizador após o evento, com a contagem final de ingressos (decisão de 10/11/2026). */
  billedAfterEvent: true,
  /** O organizador define livremente o preço do adicional cobrado do participante (decisão de 10/11/2026). */
  participantPriceSetByOrganizer: true,
};

export const PILOT = {
  price: 1000,
  rooms: 1,
  maxTalks: 10,
  maxTalkMinutes: 40,
  audioCaptureIncludedUFs: ["RJ", "SP"] as const,
  /** Abatido integralmente do pacote caso o organizador contrate o evento completo. */
  deductibleFromPackage: true,
  /** Prazo para converter o piloto em pacote completo, a partir da data do evento piloto (decisão de 10/11/2026). */
  conversionDeadlineDays: 30,
};

export const RENEWAL = {
  /** Quem renova mantém o preço, só para a próxima edição (decisão de 10/11/2026). */
  priceLocked: true,
  scope: "next_edition" as const,
};

/** Prazo de resposta depois que o organizador pede proposta pelo simulador (decisão de 10/11/2026). */
export const PROPOSAL_RESPONSE_HOURS = 24;

/** Valor mínimo do upsell por sala, limitado ao valor do pacote real do evento. */
export function getUpsellMinimum(rooms: number, participants: number): number {
  const rawMinimum = rooms * UPSELL.minPerRoom;
  return Math.min(rawMinimum, getPackagePrice(participants));
}

/**
 * Número de ingressos pagos (com o adicional) que faz o upsell igualar o pacote do evento.
 * Arredondado para cima: não existe venda de ingresso fracionado.
 */
export function getUpsellBreakeven(participants: number): number {
  return Math.ceil(getPackagePrice(participants) / UPSELL.perTicket);
}

export interface PaymentSchedule {
  signingAmount: number;
  beforeEventAmount: number;
  beforeEventDueDate: Date;
  contractDeadline: Date;
}

/** Calcula valores e datas de pagamento (30% na assinatura, 70% 15 dias antes do evento) a partir da data do evento. */
export function calculatePaymentSchedule(eventDate: Date, packagePrice: number): PaymentSchedule {
  const beforeEventDueDate = new Date(eventDate);
  beforeEventDueDate.setDate(beforeEventDueDate.getDate() - PAYMENT_SCHEDULE.beforeEventDays);

  const contractDeadline = new Date(eventDate);
  contractDeadline.setDate(contractDeadline.getDate() - CONTRACT_DEADLINE_DAYS);

  return {
    signingAmount: (packagePrice * PAYMENT_SCHEDULE.signingPercent) / 100,
    beforeEventAmount: (packagePrice * PAYMENT_SCHEDULE.beforeEventPercent) / 100,
    beforeEventDueDate,
    contractDeadline,
  };
}

/** Valor a pagar ao converter o piloto em pacote completo (pacote real menos o piloto já pago). */
export function getPilotConversionDue(participants: number): number {
  return getPackagePrice(participants) - PILOT.price;
}

/** true quando a UF do piloto tem captação de áudio inclusa (RJ ou SP). */
export function isPilotAudioCaptureIncluded(uf: string): boolean {
  return (PILOT.audioCaptureIncludedUFs as readonly string[]).includes(uf.toUpperCase());
}

/** Data-limite para converter o piloto em pacote completo, a partir da data do evento piloto. */
export function getPilotConversionDeadline(pilotEventDate: Date): Date {
  const deadline = new Date(pilotEventDate);
  deadline.setDate(deadline.getDate() + PILOT.conversionDeadlineDays);
  return deadline;
}

/** Formata um valor em reais no padrão pt-BR (R$ 2.500,00). */
export function formatPriceBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
