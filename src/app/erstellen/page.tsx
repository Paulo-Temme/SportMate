// Route "/erstellen": Assistent für ein neues Treffen; Gäste werden zur Anmeldung geleitet (F-17, F-02).
// Mit `?vorlage=<id>` ist das Formular aus einem früheren Treffen vorausgefüllt („Nochmal organisieren“, F-56).
import type { Metadata } from 'next';
import { PageFrame } from '@/components/app/page-frame';
import { CreateWizard } from '@/components/create-event/create-wizard';

export const metadata: Metadata = { title: 'Treffen erstellen' };

type CreatePageProps = PageProps<'/erstellen'>;

// Liest die Vorlage erst innerhalb der Suspense-Grenze von PageFrame, damit die Seite vorab gerendert werden kann.
async function CreateWizardWithTemplate({ searchParams }: Pick<CreatePageProps, 'searchParams'>) {
  const { vorlage } = await searchParams;
  const templateId = typeof vorlage === 'string' && vorlage !== '' ? vorlage : undefined;
  return <CreateWizard key={templateId ?? 'neu'} templateId={templateId} />;
}

export default function CreatePage({ searchParams }: CreatePageProps) {
  return (
    <PageFrame>
      <CreateWizardWithTemplate searchParams={searchParams} />
    </PageFrame>
  );
}
