import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://russelltabata.com',
  security: {
    // Content-Security-Policy <meta>, generated at build time: only this
    // site's own scripts (inline ones by hash) may run, nothing is loaded
    // from other origins, and the page can't be used to post forms elsewhere.
    // Inline *style attributes* are allowed (per-item colours like
    // style="--lbl:#…"); styles can't execute code, so that's low risk.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
      styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
    },
  },
});
