import { describe, expect, it } from "vitest";
import {
  calculatePaymentSchedule,
  getPackagePrice,
  getPilotConversionDeadline,
  getPilotConversionDue,
  getTeamAudioCaptureCost,
  getUpsellBreakeven,
  getUpsellMinimum,
  isPilotAudioCaptureIncluded,
  MIN_PACKAGE_PRICE,
  PILOT,
  PRICE_PER_PARTICIPANT,
  PROPOSAL_RESPONSE_HOURS,
  RENEWAL,
  UPSELL,
} from "./pricing.config";

describe("pacote por evento: R$25 por participante, sem faixas, sem teto", () => {
  it("usa R$25,00 por participante e piso de R$500,00", () => {
    expect(PRICE_PER_PARTICIPANT).toBe(25);
    expect(MIN_PACKAGE_PRICE).toBe(500);
  });

  it("eventos pequenos pagam o piso de R$500,00", () => {
    expect(getPackagePrice(1)).toBe(500);
    expect(getPackagePrice(20)).toBe(500); // 20 × 25 = 500, ainda no piso
  });

  it("acima do piso, é sempre participantes × R$25,00", () => {
    expect(getPackagePrice(21)).toBe(525);
    expect(getPackagePrice(100)).toBe(2500);
    expect(getPackagePrice(500)).toBe(12500);
    expect(getPackagePrice(1000)).toBe(25000);
  });

  it("não existe teto nem faixa negociada em nenhum porte", () => {
    expect(getPackagePrice(1001)).toBe(25025);
    expect(getPackagePrice(10000)).toBe(250000);
  });
});

describe("upsell no ingresso", () => {
  it("5 salas e 100 participantes: mínimo limitado ao pacote real (R$ 2.500,00, não R$ 5.000,00)", () => {
    expect(getUpsellMinimum(5, 100)).toBe(2500);
  });

  it("3 salas e 400 participantes: mínimo de R$ 3.000,00 (abaixo do pacote de R$10.000,00) e equilíbrio em 334 ingressos", () => {
    expect(getUpsellMinimum(3, 400)).toBe(3000);
    expect(getUpsellBreakeven(400)).toBe(334); // 10.000 / 30 = 333,33 → arredonda para cima
  });

  it("ponto de equilíbrio é o pacote dividido por R$30,00, arredondado para cima", () => {
    expect(getUpsellBreakeven(100)).toBe(84); // 2.500 / 30 = 83,33 → 84
    expect(getUpsellBreakeven(1000)).toBe(834); // 25.000 / 30 = 833,33 → 834
    expect(getUpsellBreakeven(10000)).toBe(8334); // 250.000 / 30 = 8.333,33 → 8334
  });

  it("mínimo por sala nunca passa do pacote real, mesmo em eventos grandes", () => {
    expect(getUpsellMinimum(5, 1500)).toBe(5000); // 5 × 1000 = 5000, abaixo do pacote de R$37.500
    expect(getUpsellMinimum(50, 1500)).toBe(37500); // 50 × 1000 = 50000, travado no pacote de R$37.500
  });
});

describe("condições de pagamento (30% na assinatura, 70% 15 dias antes do evento)", () => {
  it("calcula os valores e as datas a partir da data do evento", () => {
    const eventDate = new Date("2027-03-31T00:00:00Z");
    const schedule = calculatePaymentSchedule(eventDate, 11000);

    expect(schedule.signingAmount).toBe(3300);
    expect(schedule.beforeEventAmount).toBe(7700);
    expect(schedule.beforeEventDueDate.toISOString().slice(0, 10)).toBe("2027-03-16");
    expect(schedule.contractDeadline.toISOString().slice(0, 10)).toBe("2027-03-16");
  });
});

describe("piloto", () => {
  it("custa R$ 1.000,00 para 1 sala, até 10 palestras de 40 minutos", () => {
    expect(PILOT.price).toBe(1000);
    expect(PILOT.rooms).toBe(1);
    expect(PILOT.maxTalks).toBe(10);
    expect(PILOT.maxTalkMinutes).toBe(40);
  });

  it("é abatido integralmente do pacote ao converter para o evento completo", () => {
    expect(getPilotConversionDue(100)).toBe(2500 - 1000);
    expect(getPilotConversionDue(400)).toBe(10000 - 1000); // 400 × 25 = 10.000
  });

  it("conversão funciona em qualquer porte, sem exceção acima de 1.000 participantes", () => {
    expect(getPilotConversionDue(1500)).toBe(1500 * 25 - 1000);
  });

  it("captação de áudio inclusa apenas em RJ e SP", () => {
    expect(isPilotAudioCaptureIncluded("RJ")).toBe(true);
    expect(isPilotAudioCaptureIncluded("SP")).toBe(true);
    expect(isPilotAudioCaptureIncluded("MG")).toBe(false);
    expect(isPilotAudioCaptureIncluded("rj")).toBe(true);
  });

  it("prazo de 30 dias após o evento piloto para converter em pacote completo", () => {
    const pilotEventDate = new Date("2027-05-01T00:00:00Z");
    const deadline = getPilotConversionDeadline(pilotEventDate);
    expect(deadline.toISOString().slice(0, 10)).toBe("2027-05-31");
  });
});

describe("captação de áudio pela equipe do ScribIA (serviço à parte)", () => {
  it("1 sala, 1 dia custa R$ 800,00", () => {
    expect(getTeamAudioCaptureCost(1, 1)).toBe(800);
  });

  it("3 salas, 1 dia custa R$ 1.800,00 (800 + 2 x 500)", () => {
    expect(getTeamAudioCaptureCost(3, 1)).toBe(1800);
  });

  it("2 salas, 3 dias custa R$ 3.900,00 ((800 + 500) x 3)", () => {
    expect(getTeamAudioCaptureCost(2, 3)).toBe(3900);
  });

  it("captação pela equipe do próprio evento não tem custo adicional (0 salas contratadas com o ScribIA)", () => {
    expect(getTeamAudioCaptureCost(0, 1)).toBe(0);
  });
});

describe("upsell: cobrança e preço ao participante", () => {
  it("é cobrado do organizador após o evento, com a contagem final de ingressos", () => {
    expect(UPSELL.billedAfterEvent).toBe(true);
  });

  it("o organizador define livremente o preço cobrado do participante", () => {
    expect(UPSELL.participantPriceSetByOrganizer).toBe(true);
  });
});

describe("renovação", () => {
  it("preço travado vale só para a próxima edição", () => {
    expect(RENEWAL.priceLocked).toBe(true);
    expect(RENEWAL.scope).toBe("next_edition");
  });
});

describe("prazo de resposta da proposta", () => {
  it("é de até 24 horas", () => {
    expect(PROPOSAL_RESPONSE_HOURS).toBe(24);
  });
});
