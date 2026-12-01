import type { Contact } from '@/lib/readme';

export function Footer({
  name,
  email,
  phone,
  year,
}: {
  name: string;
  email: string | null;
  phone: Contact | null;
  year: number;
}) {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-4xl flex-col gap-4 px-6 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between dark:text-zinc-400">
        <p>
          &copy; {year} {name}
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {(email || phone) && (
            <address className="flex flex-wrap gap-x-6 gap-y-2 not-italic">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="break-all hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  {email}
                </a>
              )}
              {phone && (
                <a
                  href={phone.url}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  {phone.label}
                </a>
              )}
            </address>
          )}
          <a
            href="#top"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Back to top &uarr;
          </a>
        </div>
      </div>
    </footer>
  );
}
