import React from "react";
import Link from "next/link";
import {
  Shield,
  Trophy,
  Activity,
  Award,
  Users,
  Flame,
  Layers,
  Sparkles,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Clock,
  HeartHandshake,
  Compass,
  Lock,
  Crown
} from "lucide-react";
import "./delta-elite-landing.css";

export interface PublicLandingProps {
  signedIn?: boolean;
  demoMode?: boolean;
}

export function DeltaElitePublicLanding({
  signedIn = false,
  demoMode = false
}: PublicLandingProps) {
  return (
    <div className="e5-landing-container" data-testid="delta-elite-public-landing">
      {/* PUBLIC HEADER */}
      <header className="e5-landing-header">
        <Link href="/" className="e5-landing-logo-group">
          <img src="/teamlogos/gm.webp" alt="K.S. Delta Warszawa" width={36} height={36} style={{ objectFit: "contain" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span className="e5-landing-logo-text">DELTA WARSZAWA</span>
            <span className="e5-landing-logo-tag">ELITE 5.0 • GM 2018</span>
          </div>
        </Link>

        <div className="e5-header-actions">
          <Link href="/preview/delta-elite-5" className="e5-btn-ghost">
            Podgląd Demo
          </Link>
          <Link href={signedIn ? "/dashboard" : "/login"} className="e5-btn-login">
            {signedIn ? "Przejdź do Aplikacji" : "Zaloguj się"}
          </Link>
        </div>
      </header>

      {/* B. CINEMATIC PUBLIC HERO */}
      <section className="e5-cinematic-hero" aria-label="Hero Strony Publicznej">
        <div className="e5-hero-smoke-glow" />

        <div className="e5-hero-inner">
          <div className="e5-hero-crest-badge">
            <img src="/teamlogos/gm.webp" alt="Herb K.S. Delta Warszawa" width={52} height={52} style={{ objectFit: "contain" }} />
          </div>

          <p className="e5-hero-kicker">Oficjalna Platforma Akademii Piłkarskiej</p>

          <h1 className="e5-hero-headline">
            TWOJA DRUŻYNA. TWOJA HISTORIA.<br />
            TWOJA DROGA DO WIELKOŚCI.
          </h1>

          <p className="e5-hero-subtext">
            Cyfrowy ekosystem rocznika 2018 K.S. Delta Warszawa. Profesjonalne centrum meczowe, paszport sportowy, bezpieczna frekwencja oraz unikalne karty klubowe.
          </p>

          <div className="e5-hero-cta-group">
            <Link href={signedIn ? "/dashboard" : "/login"} className="e5-btn-cta-primary">
              <Shield size={18} /> {signedIn ? "Przejdź do Panelu Klubu" : "Zaloguj się do Klubu"}
            </Link>
            <Link href="#moduly" className="e5-btn-cta-secondary">
              Poznaj Aplikację <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* C. INTERACTIVE PRODUCT SHOWCASE (8 MODUŁÓW ELITE 5.0) */}
      <section id="moduly" className="e5-showcase-section" aria-label="Moduły Aplikacji">
        <div className="e5-section-header">
          <span className="e5-section-kicker">Ekosystem DELTA ELITE 5.0</span>
          <h2 className="e5-section-title">Wszystko dla Młodego Sportowca i Rodzica</h2>
        </div>

        <div className="e5-showcase-grid">
          {/* 1. Match Day Center */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <Shield size={26} color="#ef4444" />
            </div>
            <h3 className="e5-showcase-card-title">Match Day Center</h3>
            <p className="e5-showcase-card-desc">
              Cinematic Match Hero, powołania, godzina zbiórki, nawigacja do obiektu oraz autentyczny protokół pomeczowy (+60 XP).
            </p>
            <Link href="/preview/match-experience" className="e5-showcase-card-link">
              Zobacz widok meczu <ArrowRight size={14} />
            </Link>
          </div>

          {/* 2. Premium Training Center */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <Activity size={26} color="#3b82f6" />
            </div>
            <h3 className="e5-showcase-card-title">Training Center</h3>
            <p className="e5-showcase-card-desc">
              Przygotowanie do treningu, frekwencja RSVP, obecność zweryfikowana przez trenera (+40 XP) i dynamiczna bitwa taktyczna.
            </p>
            <Link href="/preview/training-experience" className="e5-showcase-card-link">
              Zobacz centrum treningowe <ArrowRight size={14} />
            </Link>
          </div>

          {/* 3. Player Passport */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <Award size={26} color="#f59e0b" />
            </div>
            <h3 className="e5-showcase-card-title">Player Passport</h3>
            <p className="e5-showcase-card-desc">
              Oficjalna tożsamość sportowa, licencja klubowa, numer koszulki i gotowość do paszportu multiklubowego bez ujawniania danych PII.
            </p>
            <Link href="/preview/player-experience" className="e5-showcase-card-link">
              Sprawdź paszport <ArrowRight size={14} />
            </Link>
          </div>

          {/* 4. Road to Glory */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <Compass size={26} color="#f59e0b" />
            </div>
            <h3 className="e5-showcase-card-title">Road to Glory</h3>
            <p className="e5-showcase-card-desc">
              Stadionowa ścieżka rozwoju od boiska treningowego po główną arenę. Rzeczywisty pasek postępu XP i kamienie milowe kariery.
            </p>
            <Link href="/preview/player-experience" className="e5-showcase-card-link">
              Poznaj Drogę do Chwały <ArrowRight size={14} />
            </Link>
          </div>

          {/* 5. Kolekcja Kart */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <Layers size={26} color="#ec4899" />
            </div>
            <h3 className="e5-showcase-card-title">Kolekcja Kart 2D/3D</h3>
            <p className="e5-showcase-card-desc">
              Cyfrowy album kart zawodników z podziałem na rangi: Common, Rare, Gold, Matchday, Inferno oraz unikalne Legendy.
            </p>
            <Link href="/preview/collection-experience" className="e5-showcase-card-link">
              Otwórz album kart <ArrowRight size={14} />
            </Link>
          </div>

          {/* 6. Paczki i Walkout */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <Flame size={26} color="#ef4444" />
            </div>
            <h3 className="e5-showcase-card-title">Paczki i Walkouty</h3>
            <p className="e5-showcase-card-desc">
              Emocjonujące otwieranie paczek kart z podglądem wideo stadionu oraz natychmiastowym statycznym fallbackiem przy wolnym łączu.
            </p>
            <Link href="/preview/collection-experience" className="e5-showcase-card-link">
              Zobacz sklep paczek <ArrowRight size={14} />
            </Link>
          </div>

          {/* 7. DELTA Fantasy League */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <Trophy size={26} color="#f59e0b" />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <h3 className="e5-showcase-card-title" style={{ margin: 0 }}>Fantasy League</h3>
              <span style={{ fontSize: "0.68rem", fontWeight: 800, padding: "2px 8px", borderRadius: "999px", background: "rgba(245,158,11,0.18)", color: "#fbbf24", border: "1px solid rgba(245,158,11,0.4)" }}>
                BETA / W PRZYGOTOWANIU
              </span>
            </div>
            <p className="e5-showcase-card-desc">
              Klubowa liga menedżerska (wersja BETA / w przygotowaniu): kadra 8 zawodników (6 w podstawie + 2 rezerwa) i punkty za realne występy.
            </p>
            <Link href="/preview/fantasy-experience" className="e5-showcase-card-link">
              Zobacz zapowiedź BETA <ArrowRight size={14} />
            </Link>
          </div>

          {/* 8. Parent Center */}
          <div className="e5-showcase-card">
            <div className="e5-showcase-icon-box">
              <HeartHandshake size={26} color="#10b981" />
            </div>
            <h3 className="e5-showcase-card-title">Parent Center</h3>
            <p className="e5-showcase-card-desc">
              Dedykowana strefa dla rodzica: przejrzysty kalendarz, deklaracje RSVP jednym kliknięciem i pewność ochrony danych dziecka.
            </p>
            <Link href="/login" className="e5-showcase-card-link">
              Strefa Rodzica <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* D. ROAD TO GLORY STORYTELLING */}
      <section className="e5-story-section" aria-label="Filozofia Rozwoju">
        <div className="e5-story-inner">
          <div className="e5-section-header">
            <span className="e5-section-kicker">Filozofia Akademii DELTA</span>
            <h2 className="e5-section-title">Od Pierwszego Treningu do Wielkich Osiągnięć</h2>
            <p style={{ color: "#94a3b8", maxWidth: "600px", margin: "8px 0 0" }}>
              Sport Passport rośnie wraz z prawdziwym zaangażowaniem na murawie. Bez presji na wyniki — liczy się pasja, frekwencja i duch zespołu.
            </p>
          </div>

          <div className="e5-story-timeline">
            <div className="e5-story-step">
              <span className="e5-story-step-num">01</span>
              <h4 className="e5-story-step-title">Pierwszy Trening</h4>
              <p className="e5-story-step-desc">
                Dołączenie do akademii, odbiór sprzętu klubowego i pierwsze zaliczone zajęcia z uśmiechem (+40 XP).
              </p>
            </div>

            <div className="e5-story-step">
              <span className="e5-story-step-num">02</span>
              <h4 className="e5-story-step-title">Debiut Meczowy</h4>
              <p className="e5-story-step-desc">
                Pierwsze powołanie, założenie czerwono-czarnych barw i wybiegnięcie na ligową murawę z zespołem (+60 XP).
              </p>
            </div>

            <div className="e5-story-step">
              <span className="e5-story-step-num">03</span>
              <h4 className="e5-story-step-title">Ciągły Rozwój</h4>
              <p className="e5-story-step-desc">
                Budowanie serii treningowych, postępy motoryczne, asysty, bramki i odblokowywanie stadionowych szczebli.
              </p>
            </div>

            <div className="e5-story-step">
              <span className="e5-story-step-num">04</span>
              <h4 className="e5-story-step-title">Trwała Historia</h4>
              <p className="e5-story-step-desc">
                Kompletna, zweryfikowana kronika kariery zawodnika zapisana w niezmiennym Sport Passport na lata.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* E. COLLECTION SHOWCASE PREVIEW */}
      <section className="e5-showcase-section" aria-label="Podgląd Rzadkości Kart">
        <div className="e5-section-header">
          <span className="e5-section-kicker">Oficjalny Album Kart</span>
          <h2 className="e5-section-title">Sześć Stopni Kart Kolekcjonerskich</h2>
        </div>

        <div className="e5-cards-showcase-row">
          <div className="e5-card-sample">
            <Shield size={36} color="#94a3b8" />
            <h4 style={{ color: "#ffffff", margin: "12px 0 4px" }}>Common</h4>
            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Karty Bazowe</span>
          </div>
          <div className="e5-card-sample">
            <Shield size={36} color="#38bdf8" />
            <h4 style={{ color: "#ffffff", margin: "12px 0 4px" }}>Rare</h4>
            <span style={{ fontSize: "0.75rem", color: "#38bdf8" }}>Wyróżniające</span>
          </div>
          <div className="e5-card-sample">
            <Shield size={36} color="#f59e0b" />
            <h4 style={{ color: "#ffffff", margin: "12px 0 4px" }}>Gold</h4>
            <span style={{ fontSize: "0.75rem", color: "#fbbf24" }}>Mistrzowskie</span>
          </div>
          <div className="e5-card-sample matchday">
            <Shield size={36} color="#60a5fa" />
            <h4 style={{ color: "#ffffff", margin: "12px 0 4px" }}>Matchday</h4>
            <span style={{ fontSize: "0.75rem", color: "#93c5fd" }}>Bohater Kolejki</span>
          </div>
          <div className="e5-card-sample inferno">
            <Flame size={36} color="#ef4444" />
            <h4 style={{ color: "#ffffff", margin: "12px 0 4px" }}>Inferno</h4>
            <span style={{ fontSize: "0.75rem", color: "#f87171" }}>Płonąca Elita</span>
          </div>
          <div className="e5-card-sample legend">
            <Crown size={36} color="#f59e0b" />
            <h4 style={{ color: "#ffffff", margin: "12px 0 4px" }}>Legend</h4>
            <span style={{ fontSize: "0.75rem", color: "#fbbf24" }}>Ikony Klubu</span>
          </div>
        </div>
      </section>

      {/* H. PREMIUM FOOTER */}
      <footer className="e5-landing-footer">
        <div className="e5-footer-inner">
          <div className="e5-footer-grid">
            <div className="e5-footer-col">
              <h4 className="e5-footer-title">K.S. Delta Warszawa</h4>
              <p style={{ fontSize: "0.85rem", color: "#94a3b8", lineHeight: 1.6, margin: 0 }}>
                Klub Sportowy Delta Warszawa — Rocznik 2018 Górny Mokotów. Pasja, profesjonalizm i rozwój młodych piłkarzy.
              </p>
            </div>

            <div className="e5-footer-col">
              <h4 className="e5-footer-title">Aplikacja</h4>
              <Link href="/preview/match-experience" className="e5-footer-link">Centrum Meczowe</Link>
              <Link href="/preview/training-experience" className="e5-footer-link">Centrum Treningowe</Link>
              <Link href="/preview/player-experience" className="e5-footer-link">Player Passport</Link>
              <Link href="/preview/fantasy-experience" className="e5-footer-link">Fantasy League</Link>
            </div>

            <div className="e5-footer-col">
              <h4 className="e5-footer-title">Dostęp</h4>
              <Link href="/login" className="e5-footer-link">Logowanie Rodzica / Trenera</Link>
              <Link href="/preview/delta-elite-5" className="e5-footer-link">Publiczne Demo</Link>
            </div>
          </div>

          <div className="e5-footer-bottom">
            <span>© 2026 K.S. Delta Warszawa GM 2018. Wszelkie prawa zastrzeżone.</span>
            <span>Bezpieczny Ekosystem DELTA ELITE 5.0 (Zero Public PII)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default DeltaElitePublicLanding;
