import type { Metadata } from 'next';
import { CardCatto } from '@ccatto/ui';

// Starter Terms of Service for apps built on this template.
// English-only by design — see the note in ../privacy/page.tsx. Customize the
// constants and the user-content sections to match your app, and have it
// reviewed before publishing. If your app accepts user-generated content, an
// app store (Apple) will require a content-moderation / reporting story — keep
// the "Content moderation" section and make sure the app actually implements it.

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms that govern your use of the app.',
};

// TODO: customize these for your app. Optionally add a CONTACT_EMAIL and wire it
// into the "Contact us" section below if you want an email contact channel.
const APP_NAME = 'My App';
const COMPANY = 'Your Company LLC';
const EFFECTIVE_DATE = 'January 1, 2026';

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <CardCatto width="full" bodyPadding="lg">
        <article className="flex flex-col gap-6 text-gray-700 dark:text-gray-300">
          <header>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
              Terms of Service
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Effective {EFFECTIVE_DATE}
            </p>
          </header>

          <p>
            These Terms of Service (&ldquo;Terms&rdquo;) govern your use of{' '}
            {APP_NAME} (the &ldquo;App&rdquo;), operated by {COMPANY}. By creating
            an account or using the App, you agree to these Terms. If you do not
            agree, do not use the App.
          </p>

          <Section title="Who can use the App">
            <p>
              You must be at least 13 years old to use the App. By using it, you
              represent that you meet this requirement and that the information
              you provide is accurate.
            </p>
          </Section>

          <Section title="Your account">
            <p>
              You are responsible for the activity on your account and for
              keeping your login credentials secure. Notify us promptly if you
              believe your account has been used without your permission.
            </p>
          </Section>

          <Section title="User content">
            {/* Keep/adapt this if your app accepts user-generated content. */}
            <p>
              If the App lets you post content (&ldquo;User Content&rdquo;), you
              retain ownership of it and grant us a non-exclusive, worldwide,
              royalty-free license to display and distribute it within the App.
            </p>
            <p className="mt-2">When posting, you agree that your User Content will:</p>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              <li>Not be false, misleading, defamatory, or harassing.</li>
              <li>
                Not contain hateful, obscene, or otherwise objectionable
                material.
              </li>
              <li>
                Not infringe anyone&rsquo;s intellectual property or privacy
                rights.
              </li>
              <li>Not include spam, advertising, or unlawful content.</li>
            </ul>
          </Section>

          <Section title="Content moderation">
            <p>
              We do not tolerate objectionable content or abusive users. Users
              can report content, and we review reports and may remove content or
              suspend accounts that violate these Terms. We may remove any User
              Content at our discretion.
            </p>
          </Section>

          <Section title="Acceptable use">
            <p>You agree not to:</p>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              <li>Break the law or these Terms.</li>
              <li>
                Attempt to disrupt, reverse engineer, or gain unauthorized access
                to the App.
              </li>
              <li>Impersonate others or misrepresent your affiliation.</li>
            </ul>
          </Section>

          <Section title="Intellectual property">
            <p>
              The App, including its design, logos, and software, is owned by{' '}
              {COMPANY} and protected by intellectual property laws. These Terms
              do not grant you any right to our trademarks or branding.
            </p>
          </Section>

          <Section title="Disclaimer of warranties">
            <p>
              The App is provided &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; without warranties of any kind, whether express or
              implied. We do not warrant that the App will be uninterrupted,
              secure, or error-free.
            </p>
          </Section>

          <Section title="Limitation of liability">
            <p>
              To the fullest extent permitted by law, {COMPANY} will not be liable
              for any indirect, incidental, special, consequential, or punitive
              damages, or any loss of data or goodwill, arising from your use of
              the App.
            </p>
          </Section>

          <Section title="Termination">
            <p>
              You may stop using the App at any time. We may suspend or terminate
              your access if you violate these Terms or to protect the App and its
              users.
            </p>
          </Section>

          <Section title="Changes to these Terms">
            <p>
              We may update these Terms from time to time. When we do, we will
              revise the &ldquo;Effective&rdquo; date above. Your continued use of
              the App after changes take effect means you accept the updated
              Terms.
            </p>
          </Section>

          <Section title="Contact us">
            <p>
              Questions about these Terms? You can reach us through the {APP_NAME}{' '}
              app or its App Store listing. The App is provided by {COMPANY}.
            </p>
          </Section>
        </article>
      </CardCatto>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-gray-50">
        {title}
      </h2>
      {children}
    </section>
  );
}
