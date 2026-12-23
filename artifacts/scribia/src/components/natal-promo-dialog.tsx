import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { GRADIENTE_MARCA } from "@/utils/paleta"
import { ChevronRight, MessageCircle } from "lucide-react"

const WHATSAPP_NUMBER = "5521997478748"

const STRIPE_LINK_PACOTE_NATAL =
  "https://buy.stripe.com/8x200jgvMd5U4KR8yC97G04?prefilled_promo_code=NATAL2026"

const WHATSAPP_MENSAGEM_PARCELADO = [
  "Olá, ScribIA! 👋",
  "",
  "Quero contratar o Pacote de 10 Palestras da promoção de Natal (R$ 840, 30% de desconto),",
  "mas parcelado em 6x. Pode me mandar o link de pagamento parcelado?",
].join("\n")

interface NatalPromoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NatalPromoDialog({ open, onOpenChange }: NatalPromoDialogProps) {
  function abrirWhatsappParcelado() {
    const text = encodeURIComponent(WHATSAPP_MENSAGEM_PARCELADO)
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md overflow-hidden p-0">
        <div className="p-7 text-white" style={{ backgroundImage: GRADIENTE_MARCA }}>
          <p className="text-sm font-semibold uppercase tracking-wide text-white/80">
            Natal ScribIA 2026
          </p>
          <h2 className="mt-1 text-2xl font-extrabold">
            Pacote de 10 palestras com 30% de desconto
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/90">
            Só para palestrantes. De R$ 1.200 por{" "}
            <span className="font-bold">R$ 840</span>, à vista, ou em até 6x. Vale só até
            25/12, às 23h59.
          </p>
        </div>

        <div className="flex flex-col gap-3 p-7">
          <a
            href={STRIPE_LINK_PACOTE_NATAL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <Button size="lg" className="group w-full bg-[#1B1930] text-base font-semibold text-white">
              <span className="flex items-center gap-2">
                Pagar à vista, R$ 840
                <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
            </Button>
          </a>

          <Button
            size="lg"
            variant="outline"
            className="w-full text-base font-semibold"
            onClick={abrirWhatsappParcelado}
          >
            <span className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Quero parcelar em 6x
            </span>
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            O parcelamento é combinado direto pelo WhatsApp.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
