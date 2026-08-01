import type { Metadata } from 'next';
import { CardCatto } from '@ccatto/ui';

// Starter Privacy Policy for apps built on this template.
//
// Legal pages are intentionally English-only and inline (not in i18n messages):
// a privacy policy must be legally precise, and machine-translating it across
// locales creates liability. Customize the constants and the "Information we
// collect" / "How your information is shared" sections to match what YOUR app
// actually does, then have it reviewed before you publish to an app store.

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How we collect, use, and protect your information.',
};

// TODO: customize these for your app. Optionally add a CONTACT_EMAIL and wire it
// into the "Contact us" section below if you want an email contact channel.
const APP_NAME = 'My App';
const COMPANY = 'Your Company LLC';
const EFFECTIVE_DATE = 'January 1, 2026';

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <CardCatto width="full" bodyPadding="lg">
        <article className="flex flex-col gap-6 text-gray-700 dark:text-gray-300">
          <header>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Effective {EFFECTIVE_DATE}
            </p>
          </header>

          <p>
            {APP_NAME} (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;)
            is operated by {COMPANY}. This Privacy Policy explains what
            information we collect, how we use it, and the choices you have. By
            using {APP_NAME} (the &ldquo;App&rdquo;) you agree to this policy.
          </p>

          <Section title="Information we collect">
            {/* TODO: edit this list to reflect exactly what your app collects. */}
            <p>We collect only the information needed to run the App:</p>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              <li>
                <strong>Account information</strong> — your name, email address,
                and (if enabled) phone number, provided when you create an
                account or sign in.
              </li>
              <li>
                <strong>Content you create</strong> — the content you choose to
                post in the App.
              </li>
              <li>
                <strong>Account identifier</strong> — a user ID we assign to link
                your content and settings to your account.
              </li>
            </ul>
            <p className="mt-2">
              We do <strong>not</strong> collect precise location, payment card
              numbers, health data, contacts, or advertising identifiers, and we
              do <strong>not</strong> track you across other apps or websites.
            </p>
          </Section>

          <Section title="How we use your information">
            <ul className="list-disc space-y-1 pl-6">
              <li>To create and secure your account and sign you in.</li>
              <li>To provide the features of the App.</li>
              <li>
                To send you account-related messages, such as a verification
                code.
              </li>
              <li>To operate, maintain, and improve the App.</li>
            </ul>
            <p className="mt-2">
              We use your information only for the functionality of the App. We
              do not use it for third-party advertising or sell it.
            </p>
          </Section>

          <Section title="How your information is shared">
            {/* TODO: list your actual service providers (hosting, auth, SMS/email). */}
            <p>
              We do not sell your personal information. We share it only with
              service providers who help us run the App, and only as needed to
              provide it (for example, cloud hosting, authentication, and
              messaging providers).
            </p>
            <p className="mt-2">
              We may also disclose information if required by law or to protect
              the rights, safety, and security of our users and the App.
            </p>
          </Section>

          <Section title="Data retention">
            <p>
              We keep your account information and content for as long as your
              account is active. You may request deletion of your account and
              associated data at any time, after which we remove it except where
              we must retain it to comply with the law.
            </p>
          </Section>

          <Section title="Your choices and rights">
            <ul className="list-disc space-y-1 pl-6">
              <li>You can review and update your account information in the App.</li>
              <li>
                You can request that we delete your account and personal data by
                contacting us (see below).
              </li>
            </ul>
          </Section>

          <Section title="Children's privacy">
            <p>
              The App is not directed to children under 13, and we do not
              knowingly collect personal information from children under 13. If
              you believe a child has provided us information, contact us and we
              will delete it.
            </p>
          </Section>

          <Section title="Security">
            <p>
              We use reasonable technical and organizational measures to protect
              your information. No method of transmission or storage is
              completely secure, however, and we cannot guarantee absolute
              security.
            </p>
          </Section>

          <Section title="Changes to this policy">
            <p>
              We may update this Privacy Policy from time to time. When we do, we
              will revise the &ldquo;Effective&rdquo; date above.
            </p>
          </Section>

          <Section title="Contact us">
            <p>
              If you have questions about this Privacy Policy or your data, or to
              request deletion of your account, you can reach us through the{' '}
              {APP_NAME} app or its App Store listing. This policy is provided by{' '}
              {COMPANY}.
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
