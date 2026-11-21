import { t } from "@/i18n";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Layout";

export default function NotFound() {
  return (
    <div className="hero-bg">
      <Container className="flex min-h-[60svh] flex-col items-center justify-center py-20 text-center">
        <p className="wordmark text-[clamp(72px,16vw,160px)] text-primary">
          404<span className="text-accent">.</span>
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl">{t.notFound.title}</h1>
        <p className="mt-3 max-w-md text-lg text-muted">{t.notFound.text}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">{t.notFound.home}</ButtonLink>
          <ButtonLink href="/nudim" variant="secondary">
            {t.notFound.browse}
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}
