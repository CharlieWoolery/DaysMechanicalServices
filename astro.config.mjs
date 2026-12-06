// @ts-check
import { defineConfig, envField } from 'astro/config';
import netlify from '@astrojs/netlify';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // TODO: CONTENT — replace with the real production domain (used for canonical URLs and Open Graph tags).
  site: 'https://www.example.com',

  // Every page is pre-rendered to static HTML at build time.
  // Only routes that opt out with `export const prerender = false`
  // (just src/pages/api/contact.ts) run on demand as a Netlify Function.
  output: 'static',
  adapter: netlify({
    // Edge Functions emulation spawns a local Deno server that fails to start on
    // Windows ("Could not establish a connection to the Netlify Edge Functions
    // local development server"). This site uses no Edge Functions, so turn it off.
    // The other two keys are the adapter's defaults; the type requires all three.
    devFeatures: { edgeFunctions: false, images: true, environmentVariables: false },
  }),

  // Typed environment variables for the contact endpoint. `access: 'secret'`
  // means they are read at runtime on the server and never bundled into client
  // code or baked into the build output. All optional: with no RESEND_API_KEY,
  // `npm run dev` logs submissions to the terminal. See .env.example.
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
