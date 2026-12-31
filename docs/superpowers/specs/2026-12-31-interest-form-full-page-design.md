# Full-page property interest form

## Decision

When a visitor clicks “I am interested” / “Me interesa” from a property card on the landing page or a collection page, the site will navigate to the full properties inquiry page instead of rendering the form inside the card.

Approved flow:

```text
Property card CTA
  → /propiedades/?propiedad={id}&origen=landing#contacto
  → full-width ContactForm opens with the selected property
```

The English equivalent will use `/en/properties/?propiedad={id}&origen=landing#contacto`.

## Scope

- Add a public `/propiedades/` inquiry route and its English equivalent `/en/properties/`.
- Reuse the existing `ContactForm`; do not create a second form or duplicate submission logic.
- Change the landing/collection `PropertyCard` interest CTA to navigate to the inquiry route with the public property ID.
- Preserve the selected property banner, property metadata, Reel URL, WhatsApp context, and `origen=landing` in the form submission.
- Keep the property-detail page behavior unchanged unless a regression requires a shared adjustment.
- If the route has no valid property ID, show the full form without a selected-property panel rather than rendering a compressed card form.

## UX behavior

1. Clicking “Me interesa” closes any open Reel modal through navigation/unmount.
2. The browser URL contains the inquiry route, property ID, source, and `#contacto` hash.
3. The page renders the existing large contact hero and form at normal page width.
4. The form scrolls into view on the `#contacto` hash and displays the selected property when the ID resolves.
5. The CTA is a normal client-side navigation and does not submit or transmit contact data.

## Implementation boundaries

- `PropertyCard.tsx`: replace the inline `ContactForm` toggle with a localized navigation target.
- `App.tsx`: register the inquiry page routes.
- New inquiry page component: provide the full-page shell and render `ContactForm` using the query-selected property.
- `ContactForm.tsx`: keep query-based property resolution and submission behavior; only adjust props if needed for the new route.
- Tests: verify Spanish and English navigation, query preservation, selected-property rendering, and absence of the inline compressed form.

## Acceptance criteria

- From a landing-page card, clicking “Me interesa” reaches `/propiedades/?propiedad=...&origen=landing#contacto`.
- The destination has the full-width form open and the selected property visible.
- No `ContactForm` is rendered inside the original card after navigation.
- The English card reaches `/en/properties/?propiedad=...&origen=landing#contacto`.
- Existing property-detail, WhatsApp, Reel, build, lint, and catalog tests continue to pass.
- No real form submission is made during testing.
