import { HOME_COPY } from "@/lib/config";
import { GoldButton } from "@/components/GoldButton";

export function RegisterCTA() {
  return (
    <section className="bg-ivory pb-section">
      <div className="max-w-5xl mx-auto px-5 sm:px-gutter-lg flex justify-center">
        <GoldButton
          href="/register"
          className="!bg-rose !border-rose !text-ivory hover:!bg-wine hover:!border-wine"
        >
          {HOME_COPY.primaryCta}
        </GoldButton>
      </div>
    </section>
  );
}
