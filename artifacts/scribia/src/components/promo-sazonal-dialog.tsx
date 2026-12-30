import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { GRADIENTE_MARCA } from "@/utils/paleta"
import { ChevronRight } from "lucide-react"

const STRIPE_LINK_PACOTE_PROMO =
  "https://buy.stripe.com/8x200jgvMd5U4KR8yC97G04?prefilled_promo_code=ANONOVO26"

const MERCADOPAGO_LINK_PACOTE_PROMO = "https://mpago.li/1CxFNYp"

interface PromoSazonalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PromoSazonalDialog({ open, onOpenChange }: PromoSazonalDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md overflow-hidden p-0">
        <div className="p-7 text-white" style={{ backgroundImage: GRADIENTE_MARCA }}>
          <p className="text-sm font-semibold uppercase tracking-wide text-white/80">
            Promoção de Ano Novo ScribIA
          </p>
          <h2 className="mt-1 text-2xl font-extrabold">
            Pacote de 10 palestras com 25% de desconto
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/90">
            Só para palestrantes. De R$ 1.200 por{" "}
            <span className="font-bold">R$ 900</span>, à vista, ou em até 6x sem juros. Vale só
            até 01/01, às 23h59.
          </p>
        </div>

        <div className="flex flex-col gap-3 p-7">
          <a
            href={STRIPE_LINK_PACOTE_PROMO}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <Button size="lg" className="group w-full bg-[#1B1930] text-base font-semibold text-white">
              <span className="flex items-center gap-2">
                Pagar à vista, R$ 900
                <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
            </Button>
          </a>

          <a
            href={MERCADOPAGO_LINK_PACOTE_PROMO}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <Button size="lg" variant="outline" className="w-full text-base font-semibold">
              <span className="flex items-center gap-2">
                Parcelar em até 6x sem juros
                <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
            </Button>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  )
}
