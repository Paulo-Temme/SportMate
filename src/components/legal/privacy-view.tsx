// Datenschutzerklärung: gespeicherte Daten, Sichtbarkeit, Ortssuche, Demo-Modus, Dienste und Rechte (F-45).
// Der Text beschreibt nur, was der Code tut. Ändern sich Speicherung, Dienste oder Rechte, muss er mitgezogen werden.
import { legalContact, type LegalContact } from '@/lib/legal/contact';
import { ExternalLink } from './external-link';
import { ContactEmail, LegalContactDetails, ProjectLink } from './legal-contact-details';
import { LegalSection } from './legal-section';
import styles from './legal.module.css';

function StoredData() {
  return (
    <LegalSection title="Welche Daten wir speichern">
      <p>Stöbern geht ohne Konto. Mit einem Konto speichern wir, was du eingibst und was du in der App tust:</p>
      <dl className={styles.facts}>
        <dt>Konto</dt>
        <dd>E-Mail-Adresse, Anzeigename und Passwort. Anmeldung und Passwort verwaltet der Dienst Supabase.</dd>
        <dt>Profil</dt>
        <dd>Freiwillig: Kurztext, Gegend, Altersgruppe und Sportarten mit Niveau. Dazu der Zeitpunkt, seit dem es dein Profil gibt.</dd>
        <dt>Treffen</dt>
        <dd>Deine Angaben zum Treffen, zum Beispiel Titel, Beschreibung, Zeit und Treffpunkt mit Kartenposition.</dd>
        <dt>Teilnahmen</dt>
        <dd>Bei welchen Treffen du dabei bist und seit wann.</dd>
        <dt>Hallenanfragen</dt>
        <dd>Halle, Zeit, Personenzahl, Richtpreis und Status, dazu dein Anzeigename und deine E-Mail-Adresse als Kontakt.</dd>
        <dt>Hallen und Hallenbilder</dt>
        <dd>Nur wenn du Hallen betreibst: die Angaben zu deinen Hallen und die Bilder, die du hochlädst.</dd>
        <dt>Blockierungen</dt>
        <dd>Wen du blockiert hast und wann.</dd>
        <dt>Meldungen</dt>
        <dd>
          Wer wen gemeldet hat, Grund, freiwilliger Text und Zeitpunkt. Haben drei verschiedene Personen ein Konto gemeldet, wird es automatisch gesperrt. Dann kann es keinen Treffen mehr beitreten und keine erstellen. Den Zeitpunkt der Sperre speichern wir im Profil.
        </dd>
      </dl>
      <p>In unserer Datenbank gibt es derzeit keine automatische Löschung nach einer festen Frist.</p>
    </LegalSection>
  );
}

function Visibility() {
  return (
    <LegalSection title="Wer was sehen kann">
      <ul className={styles.list}>
        <li>Alle, auch ohne Konto: Profile, Treffen mit Treffpunkt und Namen der organisierenden Person, Hallen mit Bildern und Namen der Betreiberperson, belegte Zeiten einer Halle ohne Namen.</li>
        <li>Teilnehmende und die organisierende Person eines Treffens: die Anzeigenamen aller Teilnehmenden.</li>
        <li>Die Betreiberperson einer Halle: deine Anfrage mit Anzeigename und E-Mail-Adresse.</li>
        <li>Nur du: deine Liste blockierter Personen.</li>
        <li>Nur das Projektteam: Meldungen.</li>
      </ul>
      <p>Deine E-Mail-Adresse steht nicht in deinem Profil. Der Zeitpunkt einer Sperre gehört technisch zu den öffentlich abrufbaren Profildaten; die App zeigt ihn anderen nicht an.</p>
    </LegalSection>
  );
}

function PlaceSearchNotice() {
  return (
    <LegalSection title="Suche nach Orten">
      <p>
        Beim Erstellen eines Treffens kannst du nach Postleitzahl, Ort und Straße suchen. Diese Suchangaben verwenden wir nur für die aktuelle Suche und speichern sie nicht. Den Treffpunkt, den du für dein Treffen festlegst, speichern wir mit dem Treffen.
      </p>
      <p>Deinen Gerätestandort fragt SportMate nicht ab.</p>
    </LegalSection>
  );
}

function BrowserStorage() {
  return (
    <LegalSection title="Speicher in deinem Browser und Demo-Modus">
      <p>Damit du angemeldet bleibst, liegt deine Sitzung im lokalen Speicher deines Browsers (localStorage). SportMate setzt selbst keine Cookies und bindet keine Analyse- oder Werbedienste ein.</p>
      <p>
        Läuft SportMate im Demo-Modus, steht das oben auf jeder Seite. Dann landen deine Eingaben nicht in unserer Datenbank. Konto, Profil, Hallenanfragen, Zahlungen, Blockierungen und Meldungen bleiben im lokalen Speicher deines Browsers, bis du ihn löschst. Treffen, Teilnahmen, Hallen und Hallenbilder sind nach dem Neuladen wieder weg.
      </p>
    </LegalSection>
  );
}

function Services() {
  return (
    <LegalSection title="Welche Dienste beteiligt sind">
      <p>Ruft dein Browser einen Dienst auf, erfährt dieser technisch bedingt deine IP-Adresse.</p>
      <dl className={styles.facts}>
        <dt>Supabase</dt>
        <dd>
          Konto, Datenbank und Hallenbilder. Nicht im Demo-Modus. <ExternalLink href="https://supabase.com/privacy">Datenschutz bei Supabase</ExternalLink>
        </dd>
        <dt>Vercel</dt>
        <dd>
          Hosting: liefert die Seiten von SportMate aus. <ExternalLink href="https://vercel.com/legal/privacy-policy">Datenschutz bei Vercel</ExternalLink>
        </dd>
        <dt>OpenFreeMap</dt>
        <dd>
          Karte: Dein Browser lädt den Kartenausschnitt direkt dort. Dabei werden deine IP-Adresse und der Ausschnitt übertragen. <ExternalLink href="https://openfreemap.org/privacy/">Datenschutz bei OpenFreeMap</ExternalLink>
        </dd>
        <dt>Nominatim</dt>
        <dd>
          Ortssuche der OpenStreetMap Foundation. Erst wenn du die Suche startest, sendet dein Browser Postleitzahl, Ort, wenn angegeben die Straße, und deine IP-Adresse dorthin. Nicht im Demo-Modus. <ExternalLink href="https://osmfoundation.org/wiki/Privacy_Policy">Datenschutz bei der OpenStreetMap Foundation</ExternalLink>
        </dd>
        <dt>Stripe</dt>
        <dd>
          Bezahlen gibt es nur im Demo-Modus und nur im Testmodus von Stripe. Es fließt kein echtes Geld; gib dort keine echten Kartendaten ein. Wir senden Betrag, Beschreibung der Buchung und die Kennungen von Buchung und zahlender Person. Was du auf der Zahlungsseite eingibst, geht direkt an Stripe. <ExternalLink href="https://stripe.com/de/privacy">Datenschutz bei Stripe</ExternalLink>
        </dd>
      </dl>
    </LegalSection>
  );
}

function Rights({ contact }: { contact: LegalContact }) {
  return (
    <LegalSection title="Deine Rechte">
      <p>Du hast nach der Datenschutz-Grundverordnung unter den dort genannten Voraussetzungen diese Rechte:</p>
      <ul className={styles.list}>
        <li>Auskunft über deine Daten</li>
        <li>Berichtigung falscher Daten</li>
        <li>Löschung</li>
        <li>Einschränkung der Verarbeitung</li>
        <li>Widerspruch gegen die Verarbeitung</li>
        <li>Datenübertragbarkeit</li>
        <li>Beschwerde bei einer Aufsichtsbehörde für den Datenschutz</li>
      </ul>
      <p>Dein Profil kannst du in der App selbst ändern. Es gibt noch keinen Knopf „Konto löschen“. Schreib uns, wenn wir dein Konto und deine Daten löschen sollen oder du ein anderes Recht nutzen möchtest.</p>
      {contact.email ? (
        <p>
          Kontakt: <ContactEmail email={contact.email} />
        </p>
      ) : (
        <p>
          Kontakt: <ProjectLink url={contact.projectUrl} />. Tickets auf GitHub sind öffentlich. Schreib dort keine persönlichen Daten hinein.
        </p>
      )}
    </LegalSection>
  );
}

/**
 * Inhalt von „/datenschutz“.
 * Eingaben: optional Kontaktangaben (Standard: `legalContact`). Rückgabe: Seiteninhalt; fehlende Personen als Platzhalter.
 * Feature: F-45 AK2, AK4
 */
export function PrivacyView({ contact = legalContact }: { contact?: LegalContact }) {
  return (
    <article className={styles.page}>
      <h1 className={styles.title}>Datenschutzerklärung</h1>
      <p className={styles.lead}>Hier steht, welche Daten SportMate speichert, wer sie sieht und an wen sie gehen. SportMate ist ein nicht kommerzielles Projekt an der Hochschule Flensburg.</p>
      <LegalSection title="Verantwortlich">
        <LegalContactDetails contact={contact} />
      </LegalSection>
      <StoredData />
      <Visibility />
      <PlaceSearchNotice />
      <BrowserStorage />
      <Services />
      <Rights contact={contact} />
    </article>
  );
}
