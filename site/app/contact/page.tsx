import type { Metadata } from 'next';
import { FindUs } from '@/components/page/FindUs';
import { PageHero } from '@/components/page/PageHero';
import { PublicForm } from '@/components/PublicForm';
import { submitVisitor } from '@/lib/actions';
import { churchPrograms, churchProgramTopic } from '@/lib/churchPrograms';
import { getDictionary } from '@/lib/locale';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact Promised Land Christian Center or send a prayer request.',
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const [{ locale, t }, { topic }] = await Promise.all([getDictionary(), searchParams]);
  const selectedTopic = churchProgramTopic(topic);
  const program = selectedTopic ? churchPrograms[locale][topic === 'child-sponsorship' ? 'sponsorship' : 'building'] : null;
  const fields = [
    { name: 'name', label: t.form.name, required: true },
    { name: 'phone', label: t.form.phone, type: 'tel' as const, required: true },
    { name: 'email', label: t.form.email, type: 'email' as const },
    { name: 'message', label: t.form.message, type: 'textarea' as const },
  ];
  return (
    <>
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} lede={t.contact.lede} variant="centered" />
      <section className="bg-sand px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-8 min-[900px]:grid-cols-2">
          <div className="space-y-10">
            <div id="church-inquiry" className="scroll-mt-24">
              {program && <h2 className="font-display mb-4 text-3xl font-normal text-ink">{program.title}</h2>}
              <PublicForm
                action={submitVisitor}
                fields={fields.map((field) => field.name === 'message' && program ? { ...field, required: true } : field)}
                t={t}
                submitLabel={t.contact.send}
                hidden={{ source: 'CONTACT', ...(selectedTopic && typeof topic === 'string' ? { topic } : {}) }}
                formId="contact"
              />
            </div>
            <div>
              <h2 className="font-display mb-4 text-4xl font-normal text-ink">{t.contact.prayer}</h2>
              <PublicForm
                action={submitVisitor}
                fields={fields.map((field) => field.name === 'message' ? { ...field, label: t.contact.prayer } : field)}
                formId="prayer"
                t={t}
                submitLabel={t.contact.sendPrayer}
                hidden={{ source: 'PRAYER' }}
              />
            </div>
          </div>
          <FindUs t={t} />
        </div>
      </section>
    </>
  );
}
