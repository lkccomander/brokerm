# Full-page Property Interest Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make “Me interesa” / “I am interested” from landing and collection property cards navigate to a full-width `/propiedades/` inquiry page with the selected property and form open.

**Architecture:** Add a small `PropertyInquiry` page that composes the existing `Seo`, `TopNavBar`, `ContactForm`, and `Footer` components. `PropertyCard` will navigate with the public property ID in the query string instead of mounting `ContactForm` inside the card. The existing query-based property resolution and submission logic remain the single source of truth.

**Tech Stack:** React 19, React Router DOM 7, TypeScript, Vite prerender scripts, Playwright.

## Global Constraints

- Reuse the existing `ContactForm`; do not duplicate form fields, submission logic, or FormSubmit integration.
- Spanish and English routes must preserve the selected property ID and `#contacto` hash.
- Clicking the CTA must not submit a form or transmit contact data.
- Keep property-detail page behavior unchanged.
- No real form submission during testing.
- Preserve the existing public URL convention with trailing slashes.

## Files and responsibilities

- Create `landingpage/src/pages/PropertyInquiry.tsx`: full-page inquiry shell and localized SEO metadata.
- Modify `landingpage/src/App.tsx`: register `/propiedades/` and `/en/properties/`.
- Modify `landingpage/src/components/PropertyCard.tsx`: replace inline form state/rendering with localized navigation.
- Modify `landingpage/src/hooks/useSiteLanguage.ts`: map the new inquiry routes in both language directions.
- Modify `landingpage/scripts/prerender.mjs`: prerender both inquiry routes while keeping property URLs and crawler files valid.
- Modify `landingpage/scripts/verify-prerender.mjs`: verify inquiry HTML exists and has the canonical route.
- Create `landingpage/scripts/verify-inquiry-flow.mjs`: Playwright smoke test for Spanish/English card navigation and selected-property form state.
- Modify `landingpage/package.json`: expose `npm run verify:inquiry`.

---

### Task 1: Add the full-page inquiry route

**Files:**
- Create: `landingpage/src/pages/PropertyInquiry.tsx`
- Modify: `landingpage/src/App.tsx`

**Interfaces:**
- `PropertyInquiry` consumes the current URL query through `ContactForm` and renders `ContactForm` with `sectionId="contacto"`.
- `App` produces routes `/propiedades/` and `/en/properties/` with trailing slashes.

- [ ] **Step 1: Write the page component**

Create a page that uses `useSiteLanguage()` for language selection and renders:

```tsx
<Seo
  title={isEnglish ? 'Private property consultation | Broker Mike' : 'Consulta privada de propiedades | Broker Mike'}
  description={isEnglish ? 'Request a private consultation about a Broker Mike property.' : 'Solicite una consulta privada sobre una propiedad de Broker Mike.'}
  canonicalPath={isEnglish ? '/en/properties/' : '/propiedades/'}
  language={isEnglish ? 'en' : 'es'}
/>
<TopNavBar />
<ContactForm sectionId="contacto" />
<Footer />
```

The component must not create a second form or parse the property ID itself; `ContactForm` already reads `propiedad` and `origen` from `useLocation()`.

- [ ] **Step 2: Register both routes**

Import `PropertyInquiry` in `App.tsx` and add:

```tsx
<Route path="/propiedades/" element={<PropertyInquiry />} />
<Route path="/en/properties/" element={<PropertyInquiry />} />
```

Place them before the parameterized property-detail routes so the collection path is unambiguous.

- [ ] **Step 3: Run the TypeScript build**

Run: `npm run build`

Expected: TypeScript and Vite complete successfully; the prerender script still completes.

- [ ] **Step 4: Commit the route unit**

Run:

```bash
git add landingpage/src/pages/PropertyInquiry.tsx landingpage/src/App.tsx
git commit -m "feat: add full-page property inquiry route"
```

### Task 2: Redirect card CTAs instead of rendering an inline form

**Files:**
- Modify: `landingpage/src/components/PropertyCard.tsx`

**Interfaces:**
- `PropertyCard` consumes `property.id` and `useSiteLanguage().localizePath`.
- The CTA produces `/propiedades/?propiedad={encodedId}&origen=landing#contacto` or the English equivalent.

- [ ] **Step 1: Remove inline-form-only state and imports**

Remove the `ContactForm` import, `showContactForm`, `contactFormRef`, the inline-form scrolling effect, and the `toggleContactForm` function. Keep Reel modal state, WhatsApp links, Instagram links, and card detail links.

- [ ] **Step 2: Add the navigation handler**

Import `useNavigate` and define:

```tsx
const navigate = useNavigate();
const openInterestPage = () => {
  const inquiryPath = localizePath('/propiedades/', '/en/properties/');
  navigate(`${inquiryPath}?propiedad=${encodeURIComponent(property.id)}&origen=landing#contacto`);
};
```

- [ ] **Step 3: Wire both interest buttons**

Change the Reel-modal CTA and the card-footer CTA to:

```tsx
<button type="button" onClick={openInterestPage}>
  <span className="material-symbols-outlined text-sm">arrow_forward</span>
  {isEnglish ? 'I am interested' : 'Me interesa'}
</button>
```

The navigation must replace the old inline `ContactForm` render so the landing card cannot become a narrow form column.

- [ ] **Step 4: Run lint and build**

Run: `npm run lint` and `npm run build`

Expected: both pass, and no card-level `ContactForm` remains in the compiled source.

- [ ] **Step 5: Commit the card behavior**

Run:

```bash
git add landingpage/src/components/PropertyCard.tsx
git commit -m "feat: route property interest to full-page form"
```

### Task 3: Preserve language switching and prerendered direct access

**Files:**
- Modify: `landingpage/src/hooks/useSiteLanguage.ts`
- Modify: `landingpage/scripts/prerender.mjs`
- Modify: `landingpage/scripts/verify-prerender.mjs`

**Interfaces:**
- `switchLanguagePath()` maps `/propiedades/` ↔ `/en/properties/` while preserving query and hash.
- The prerender creates `dist/propiedades/index.html` and `dist/en/properties/index.html`.

- [ ] **Step 1: Add the language-route mappings**

In the English-to-Spanish branch, map normalized `/en/properties` to `/propiedades/`. In the Spanish-to-English branch, map normalized `/propiedades` to `/en/properties/`. Return both with the existing `location.search` and `location.hash`.

- [ ] **Step 2: Add inquiry pages to prerender output**

Add both route metadata entries to the rendered public pages. The static body should contain a localized H1 and a short message that JavaScript will hydrate into the full `ContactForm`. Keep the routes available as direct URLs.

- [ ] **Step 3: Keep the inquiry route out of the sitemap if it is a form-only destination**

Build the sitemap route list from indexable base pages, collection pages, and property pages, not the two form-only inquiry pages. The inquiry HTML must still be generated for direct navigation and Caddy fallback.

- [ ] **Step 4: Extend prerender verification**

Verify both files exist, contain the correct canonical URL, and contain the localized inquiry heading. Keep all existing property, breadcrumb, price, and collection assertions intact.

- [ ] **Step 5: Run prerender checks**

Run:

```bash
npm run build
npm run verify:prerender
```

Expected: build reports the existing public URL count plus the two inquiry HTML files; prerender verification passes.

- [ ] **Step 6: Commit route and prerender support**

Run:

```bash
git add landingpage/src/hooks/useSiteLanguage.ts landingpage/scripts/prerender.mjs landingpage/scripts/verify-prerender.mjs
git commit -m "feat: prerender localized property inquiry routes"
```

### Task 4: Add automated browser verification

**Files:**
- Create: `landingpage/scripts/verify-inquiry-flow.mjs`
- Modify: `landingpage/package.json`

**Interfaces:**
- `npm run verify:inquiry` runs Playwright against `BASE_URL`, defaulting to `http://127.0.0.1:4173`.
- The script checks Spanish and English navigation without submitting the form.

- [ ] **Step 1: Add the Playwright verification script**

For each locale:

1. Open the landing page with `waitUntil: 'networkidle'`.
2. Read the first property detail link to obtain the expected property ID.
3. Click the first locale-specific interest button.
4. Assert the URL path, `propiedad` query, `origen=landing`, and `#contacto` hash.
5. Assert the selected-property panel is visible and `input[name="propiedad_id"]` equals the expected ID.
6. Assert the page-level inquiry marker is visible and no card-level inline form marker exists.

Use a page marker such as `data-testid="property-inquiry-page"` on the new page. Do not click submit and do not send any network POST to the form endpoint.

- [ ] **Step 2: Add the npm script**

Add:

```json
"verify:inquiry": "node scripts/verify-inquiry-flow.mjs"
```

- [ ] **Step 3: Run the browser verification**

Start the preview server, then run:

```bash
BASE_URL=http://127.0.0.1:4173 npm run verify:inquiry
```

Expected: Spanish and English flows pass with the selected property ID and full-page form visible.

- [ ] **Step 4: Run the complete validation set**

Run:

```bash
npm run lint
npm run build
npm run verify:prerender
npm run test:catalog-collections
BASE_URL=http://127.0.0.1:4173 npm run verify:inquiry
git diff --check
```

Expected: all commands pass; no real form submission occurs.

- [ ] **Step 5: Commit the browser verification**

Run:

```bash
git add landingpage/scripts/verify-inquiry-flow.mjs landingpage/package.json
git commit -m "test: verify full-page property interest flow"
```

## Self-review

- Spec coverage: the route, full-width form reuse, selected property, ES/EN equivalents, no inline compressed form, and no real submission are covered by Tasks 1–4.
- Placeholder scan: no unresolved placeholder markers or unspecified implementation steps are present.
- Type consistency: `PropertyInquiry` uses the existing `ContactForm` query contract; `PropertyCard` emits the exact `propiedad`, `origen`, and `#contacto` contract consumed by that form.
