import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { PublicHeader } from "@/components/layout/public-header"
import Footer from "@/components/sections/Footer"
import { LeadWizardDialog } from "@/components/lead-wizard-dialog"
import { PromoSazonalDialog } from "@/components/promo-sazonal-dialog"
import { PalestrantesDestaque } from "@/components/sections/PalestrantesDestaque"
import { FUNDO_PORTFOLIO, GRADIENTE_MARCA, GRADIENTE_MARCA_CLARO } from "@/utils/paleta"
import palestraRetrato from "@/assets/images/Nicolai_Site.png"
import palestraPalco from "@/assets/images/palestrante-palco.jpeg"
import {
  Sparkles,
  Mic,
  QrCode,
  BookOpen,
  Users,
  ChevronRight,
  Flame,
  Check,
} from "lucide-react"

/**
 * Landing do palestrante.
 *
 * ⚠️ REESCRITA EM 27/10/2026, por pedido dela, e o que mudou nao foi so
 * a cor:
 *
 * 1. FUNDO ESCURO. A pagina tinha um hero lilas claro chapado
 *    (#b9b4d4) que nao existe na paleta. Agora usa FUNDO_PORTFOLIO,
 *    o mesmo da aba de eventos e do portfolio comercial.
 * 2. PRECO. A pagina nao dizia quanto custa, em lugar nenhum, e a
 *    unica saida era o formulario. Agora o modelo esta escrito:
 *    parte fixa por palestra + valor por lead em faixas marginais.
 * 3. O PASSO 1 ESTAVA ERRADO. Dizia "seu publico envia o audio da sua
 *    fala", o que nunca foi verdade. Quem grava e a organizacao, ou o
 *    proprio palestrante em app.scribia.io/enviar-audio.
 * 4. "Livebook" em maiuscula virou "livebook": e substantivo comum.
 *
 * ⚠️ ATUALIZADA EM 13/12/2026: saiu o modelo de parte fixa + valor por
 * lead em faixas marginais (R$ 100 + R$ 6,00/5,80/5,50), e entrou valor
 * fixo unico por palestra de ate 4h (R$ 150) mais pacote de 10 palestras
 * por R$ 1.200. Saiu tambem a claim de "reengaja por 12 meses": o prazo
 * de reengajamento fica so no contrato por decisao dela, a pagina so diz
 * que reengaja. Ver reference_scribia_precos na memoria.
 *
 * 🔄 13/12/2026: o H1 virou pergunta ("efeito UAU"), a pedido dela, pra ser
 * a primeira coisa que aparece na pagina. O titulo antigo ("Seu
 * conhecimento continua em acao mesmo depois que voce desce do palco.")
 * desceu pro array `perguntas`, por escolha explicita dela (nao pra virar
 * subtitulo do hero).
 */

const perguntas = [
  "Você consegue postar o que apresentou assim que desce do palco?",
  "Você consegue criar material diferente para cada tema e evento que vai?",
  "Quem da plateia ainda lembra do que você ensinou duas semanas depois do evento?",
  "Você consegue contatar o público depois?",
  "Quantas pessoas da plateia você consegue nomear hoje?",
  "Seu conhecimento continua gerando valor depois que você desce do palco?",
]

const entregas = [
  {
    icon: BookOpen,
    titulo: "Livebooks e playbooks",
    texto:
      "A sua fala vira material escrito e organizado, em mais de um nível de leitura, e fica com quem assistiu. É o que você manda para quem pediu o conteúdo depois do evento.",
  },
  {
    icon: Sparkles,
    titulo: "Materiais para suas redes sociais",
    texto:
      "As frases de impacto viram posts, stories e videos, com a sua foto e o seu nome. Divulgação pronta, a partir da sua fala, que você não precisou produzir.",
  },
  {
    icon: Users,
    titulo: "A lista de quem te procurou",
    texto:
      "Nome e contato de quem entrou na sua palestra e autorizou a identificação, com o que cada pessoa abriu do seu material. Leads quentes, mornos e frios.",
  },
  {
    icon: Flame,
    titulo: "A temperatura de cada pessoa",
    texto:
      "Quente, morno ou frio, conforme o quanto a pessoa já consumiu do seu conteúdo, somando todas as suas palestras no ScribIA.",
  },
  {
    icon: QrCode,
    titulo: "Um QR Code que é seu",
    texto:
      "Na tela, no slide final ou impresso. É por ele que a plateia entra, e é por ele que você sabe quem entrou.",
  },
  {
    icon: Mic,
    titulo: "O seu acervo, evento após evento",
    texto:
      "Cada palestra se soma às anteriores. Quem acompanhou duas delas aparece como uma pessoa só, com o interesse acumulado.",
  },
]

const passos = [
  {
    titulo: "Você se cadastra e completa o seu perfil",
    texto:
      "O perfil é o que sai nos materiais: foto, biografia, os seus títulos e os links que você marcar como públicos.",
  },
  {
    titulo: "A gente gera a sua página de captura e o seu QR Code",
    texto:
      "O QR Code entra na sua apresentação. É por ele que a plateia entra na sua palestra, e é por ele que você sabe quem entrou.",
  },
  {
    titulo: "A gravação",
    texto:
      "Pode ser gravado pela organização do evento ou por você. O envio é pelo login do palestrante, em app.scribia.io/enviar-audio.",
  },
  {
    titulo: "Os materiais saem e o engajamento aparece",
    texto:
      "Livebooks, playbooks, resumo e cards saem da sua fala. O painel mostra quem entrou, o que cada pessoa abriu e o contato de quem autorizou.",
  },
]

/**
 * Pagamento, direto por link do Stripe.
 *
 * 27/10/2026: ate aqui o botao so abria o WhatsApp dela, porque nao
 * havia link publico pronto. Trocado em 09/11/2026 pelos dois links
 * abaixo, SO depois de confirmado com ela (de novo) as duas coisas que
 * ja derrubaram um link antes:
 *    1. A cobranca sai no CNPJ do ScribIA, a S2 Solucoes I.S.
 *       (63.623.914/0001-29), e nao no da clinica. CONFIRMADO.
 *    2. Os links NAO TEM vencimento configurado no Stripe. CONFIRMADO.
 * Se um dos dois mudar no futuro, os botoes abaixo quebram em silencio
 * numa pagina publica — conferir de novo antes de trocar os links.
 *
 * 🔄 13/12/2026: modelo de preco mudou (R$ 150 por palestra ate 4h, pacote
 * de 10 por R$ 1.200 — ver reference_scribia_precos na memoria).
 *
 * ⚠️ Price do Stripe e IMUTAVEL depois de usado numa transacao, e o Payment
 * Link fica travado no Price que tinha quando foi criado — marcar um preco
 * novo como "Padrao" no produto NAO muda os links que ja existem. Por isso
 * os dois links abaixo viraram Payment Links NOVOS, um pra cada Price novo
 * (R$ 150 avulsa, R$ 1.200 pacote).
 */
const STRIPE_LINK_AVULSA = "https://buy.stripe.com/3cI8wP4N40j8917aGK97G03"
const STRIPE_LINK_PACOTE = "https://buy.stripe.com/8x200jgvMd5U4KR8yC97G04"

// Parcelamento do Pacote de 10 Palestras (R$ 1.200, até 6x no cartao): o
// Stripe nao faz parcelamento de cartao no Brasil, so a vista. Link fixo
// do Mercado Pago, conta dedicada so a este produto (confirmado com ela em
// 29/12/2026) — quem compra por aqui cai no webhook
// mercadopago-checkout-palestrante (scribia-prod), que cria conta e Palco
// do mesmo jeito que o Stripe.
const MERCADOPAGO_LINK_PACOTE_PARCELADO = "https://mpago.li/2kLoyWg"

// Popup de promoção sazonal (Natal 2026, agora Ano Novo 2027): some sozinho
// depois do prazo, sem precisar de deploy novo no dia seguinte. Mostra 1x
// por sessão (sessionStorage), não a cada troca de página.
const PROMO_SAZONAL_PRAZO = new Date("2027-01-01T23:59:59-03:00").getTime()
const PROMO_SAZONAL_SESSION_KEY = "scribia_popup_promo_2027_01"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
}

export default function PalestrantesLandingPage() {
  const [wizardOpen, setWizardOpen] = useState(false)
  const [promoSazonalOpen, setPromoSazonalOpen] = useState(false)

  useEffect(() => {
    document.title = "ScribIA: Para palestrantes"
  }, [])

  useEffect(() => {
    if (Date.now() > PROMO_SAZONAL_PRAZO) return
    if (sessionStorage.getItem(PROMO_SAZONAL_SESSION_KEY)) return

    const timer = setTimeout(() => {
      setPromoSazonalOpen(true)
      sessionStorage.setItem(PROMO_SAZONAL_SESSION_KEY, "1")
    }, 700)
    return () => clearTimeout(timer)
  }, [])

  const abrirWizard = () => setWizardOpen(true)

  return (
    <div style={FUNDO_PORTFOLIO} className="min-h-screen bg-background text-foreground">
      <PublicHeader />

      <main>
        {/* ---------------------------------------------------------- hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div className="mx-auto max-w-6xl px-4 sm:px-8 py-14 md:py-20">
            <div className="grid gap-10 md:grid-cols-[1.15fr_1fr] md:items-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5" />
                  PARA PALESTRANTES
                </span>

                <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] md:text-[2.7rem]">
                  Você, palestrante, sabe como causar um{" "}
                  <span
                    className="bg-clip-text text-transparent"
                    style={{ backgroundImage: GRADIENTE_MARCA_CLARO }}
                  >
                    "efeito UAU"
                  </span>{" "}
                  na sua plateia?
                </h1>

                <p className="mt-5 max-w-xl text-base font-semibold leading-relaxed text-foreground">
                  Com o ScribIA você não será mais um no palco, e seus ouvintes se tornarão seus
                  leads de verdade.
                </p>

                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
                  O ScribIA é a memória dos eventos. A sua fala vira livebooks, playbooks,
                  resumos, materiais para redes sociais e cada pessoa que entra pelo seu QR Code
                  vira um lead seu, com nome, contato e o que ela usou e achou de você.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#planos">
                    <Button size="lg" className="group px-7 py-5 text-base font-semibold uppercase tracking-wide">
                      <span className="flex items-center gap-2">
                        Ver os planos
                        <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Button>
                  </a>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={abrirWizard}
                    className="px-7 py-5 text-base font-semibold uppercase tracking-wide"
                  >
                    Falar com o ScribIA
                  </Button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.15 }}
                className="grid grid-cols-2 gap-4"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-border">
                  <img
                    src={palestraPalco}
                    alt="Palestrante no palco"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="aspect-[3/4] translate-y-6 overflow-hidden rounded-2xl border border-border">
                  <img
                    src={palestraRetrato}
                    alt="Palestrante em destaque"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- perguntas */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-5xl px-4 sm:px-8 py-16">
            <h2 className="text-center text-2xl font-extrabold md:text-3xl">
              O evento acaba, você desce do palco e o que vem depois?
            </h2>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-9 grid gap-4 md:grid-cols-2"
            >
              {perguntas.map((pergunta) => (
                <motion.p
                  key={pergunta}
                  variants={itemVariants}
                  className="rounded-xl border border-border bg-card px-6 py-5 text-[15px] leading-relaxed text-muted-foreground"
                >
                  {pergunta}
                </motion.p>
              ))}
            </motion.div>

            <p className="mx-auto mt-9 max-w-2xl text-center text-[15px] leading-relaxed text-muted-foreground">
              O que você falou não precisa terminar com os aplausos. É disso que o ScribIA cuida.
            </p>
          </div>
        </section>

        {/* -------------------------------------------------------- entregas */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-6xl px-4 sm:px-8 py-16">
            <h2
              className="bg-clip-text text-center text-3xl font-extrabold text-transparent md:text-4xl"
              style={{ backgroundImage: GRADIENTE_MARCA_CLARO }}
            >
              Diferencie-se com o ScribIA
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-[15px] leading-relaxed text-muted-foreground">
              O que você recebe de cada palestra, sem precisar produzir nada além da sua fala.
            </p>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {entregas.map((entrega) => (
                <motion.div
                  key={entrega.titulo}
                  variants={itemVariants}
                  className="rounded-2xl border border-border bg-card p-6"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background">
                    <entrega.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mb-2 text-base font-bold">{entrega.titulo}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{entrega.texto}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ------------------------------------------- cta antes de como funciona */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-4xl px-4 sm:px-8 py-10 text-center">
            <a href="#planos">
              <Button
                size="lg"
                className="group px-10 py-7 text-lg font-bold uppercase tracking-wide text-white shadow-xl transition-transform hover:scale-105"
                style={{ backgroundImage: GRADIENTE_MARCA }}
              >
                <span className="flex items-center gap-2">
                  Quero ter o ScribIA
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </span>
              </Button>
            </a>
          </div>
        </section>

        {/* ---------------------------------------------------- como funciona */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-4xl px-4 sm:px-8 py-16">
            <h2 className="text-center text-2xl font-extrabold md:text-3xl">Como funciona</h2>

            <div className="mt-10 space-y-4">
              {passos.map((passo, i) => (
                <motion.div
                  key={passo.titulo}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex gap-5 rounded-2xl border border-border bg-card p-6"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundImage: GRADIENTE_MARCA }}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-bold">{passo.titulo}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {passo.texto}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ leads */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-5xl px-4 sm:px-8 py-16">
            <h2 className="text-center text-2xl font-extrabold md:text-3xl">
              Lead aqui é quem entrou na sua palestra
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-[15px] leading-relaxed text-muted-foreground">
              Não é quem passou pelo evento, nem quem viu o seu nome na programação: é quem abriu a
              sua palestra pelo QR Code ou pelo link. Você recebe todos, e o painel diz o quanto
              cada um já consumiu do seu conteúdo.
            </p>

            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {[
                {
                  nome: "Quente",
                  texto: "Consumiu dois materiais seus ou mais. Já sabe do que você falou.",
                },
                {
                  nome: "Morno",
                  texto: "Consumiu um material inteiro, ou boa parte do áudio.",
                },
                {
                  nome: "Frio",
                  texto: "Entrou e quase não tocou em nada. É onde uma mensagem sua rende mais.",
                },
              ].map((faixa) => (
                <div key={faixa.nome} className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="mb-2 text-base font-bold">{faixa.nome}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{faixa.texto}</p>
                </div>
              ))}
            </div>

            <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-border bg-card p-6 text-center">
              <h3 className="text-base font-bold">A temperatura muda com o tempo</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                O ScribIA reengaja o seu público depois da palestra. Quem entrou frio volta a
                receber o seu conteúdo e pode esquentar depois, sem você precisar fazer nada.
              </p>
            </div>

            <p className="mx-auto mt-7 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground">
              Nome e contato aparecem de quem autorizou, no termo do evento. Quem não autorizou
              continua contando no engajamento, sem identificação.
            </p>
          </div>
        </section>

        {/* ----------------------------------------------------------- planos */}
        <section id="planos" className="border-b border-border scroll-mt-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-8 py-16">
            <h2 className="text-center text-2xl font-extrabold md:text-3xl">
              Quanto custa o investimento
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-[15px] leading-relaxed text-muted-foreground">
              Um valor fixo por palestra, sem cobrança por lead.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              <div
                className="rounded-2xl p-7 text-white"
                style={{ backgroundImage: GRADIENTE_MARCA }}
              >
                <p className="text-sm font-semibold uppercase tracking-wide text-white/80">
                  Por palestra, até 4h
                </p>
                <p className="mt-2 text-4xl font-extrabold">R$ 150</p>
                <p className="mt-3 text-sm leading-relaxed text-white/90">
                  Você ganha perfil de palestrante e página de captura.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-7">
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Pacote de 10 palestras
                </p>
                <p className="mt-2 text-4xl font-extrabold text-primary">R$ 1.200</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  R$ 120 cada, para quem fechar 10 palestras.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-border bg-card p-7">
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                O que vem incluso, sem custo
              </p>
              <ul className="mt-4 space-y-3">
                {[
                  "Material automático para o público, gerado a partir da própria palestra.",
                  "Material pronto para as suas redes sociais.",
                  "Leads qualificados, com reengajamento do público.",
                ].map((linha) => (
                  <li key={linha} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {linha}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-col items-center gap-3">
              <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <a
                  href={STRIPE_LINK_AVULSA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button
                    size="lg"
                    className="group w-full bg-[#1B1930] px-8 py-6 text-base font-semibold uppercase tracking-wide text-white sm:w-auto"
                  >
                    <span className="flex items-center gap-2">
                      Contratar Palestra Avulsa
                      <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Button>
                </a>

                <a
                  href={STRIPE_LINK_PACOTE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button
                    size="lg"
                    className="group w-full scale-105 bg-[#1B1930] px-8 py-6 text-base font-semibold uppercase tracking-wide text-white shadow-lg ring-2 ring-primary sm:w-auto"
                  >
                    <span className="flex items-center gap-2">
                      Contratar Pacote (10 Palestras)
                      <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Button>
                </a>
              </div>
              <a
                href={MERCADOPAGO_LINK_PACOTE_PARCELADO}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                ou parcele o Pacote em até 6x no cartão
                <ChevronRight className="h-4 w-4" />
              </a>
              <p className="text-xs text-muted-foreground">
                Valor fixo por palestra, sem cobrança por lead.
              </p>
            </div>

            <ul className="mx-auto mt-7 max-w-2xl space-y-2.5">
              {[
                "Você paga um valor fixo por palestra, sem surpresa depois do evento.",
                "O material fica disponível para quem entrou, e continua rendendo depois do evento.",
              ].map((linha) => (
                <li key={linha} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {linha}
                </li>
              ))}
            </ul>

            <p className="mt-7 text-center text-xs text-muted-foreground">
              Valores vigentes em dezembro de 2026.
            </p>
          </div>
        </section>

        {/* -------------------------------------------------- prova social */}
        <section>
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
            <PalestrantesDestaque />
          </div>
        </section>

        {/* -------------------------------------------------------- cta final */}
        <section>
          <div className="mx-auto max-w-3xl px-4 sm:px-8 py-20 text-center">
            <h2 className="text-2xl font-extrabold md:text-3xl">
              Leve o ScribIA para a sua próxima palestra
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              Conte em qual evento você vai falar e a gente responde com o que dá para fazer, e em
              quanto tempo.
            </p>
            <Button
              size="lg"
              onClick={abrirWizard}
              className="group mt-8 px-8 py-6 text-base font-semibold uppercase tracking-wide"
            >
              <span className="flex items-center gap-2">
                Falar com o ScribIA
                <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
            </Button>
          </div>
        </section>
      </main>

      <Footer />

      <LeadWizardDialog open={wizardOpen} onOpenChange={setWizardOpen} />
      <PromoSazonalDialog open={promoSazonalOpen} onOpenChange={setPromoSazonalOpen} />
    </div>
  )
}
