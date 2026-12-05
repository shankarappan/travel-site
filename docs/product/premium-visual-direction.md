# Premium visual direction

## Intent

**Aotearoa Trails should feel like a beautifully edited journey with a capable travel planner quietly built into it.** Photography creates desire; calm, precise controls turn that desire into a trip. The experience is premium through restraint, specificity and useful detail—not decorative effects.

## Baseline diagnosis

The August 2026 baseline screenshots show a functional but visibly unfinished product:

- Desktop and mobile navigation collapse into an unspaced text row; the internal Design system link is public.
- The homepage has one competent image but no integrated search, discovery rhythm, featured stays, concierge preview, editorial journeys or trust/newsletter close.
- Customer copy repeatedly mentions fake providers, adapters, server verification, internal IDs and read-only tools.
- Destination pages read as CMS output: hero, heading, bullet list and placeholder boxes with no seasonal, itinerary, stay or story composition.
- Stay results have no photography or filtering hierarchy; primary controls have poor visible contrast and mobile is a stacked desktop form.
- Concierge resembles an empty support textarea rather than a travel-aware planning experience.
- Nearly every surface uses the same pale background, thin border and small type, producing documentation-like monotony.

## Visual personality

Cinematic, grounded, warm and quietly intelligent. Think New Zealand landscape editorial paired with luxury-hospitality composure: generous photography, precise typography, tactile natural colour, and interfaces that feel calm even when information becomes detailed.

## Typography

- **Display:** Cormorant Garamond for destination storytelling and major editorial headings. Use 500–600 weight, tight but not compressed tracking, and short line lengths.
- **Interface/body:** Manrope for navigation, controls, metadata and long-form reading.
- Type scale is fluid but restrained. Phone heroes should communicate within two to four lines, never consume the whole viewport.
- Use small uppercase kickers sparingly for place, season and story context—not as generic badges.

## Colour

- **Alpine ink:** near-black forest `#13221d` for text and deep surfaces.
- **Pounamu:** muted green `#315f50` for key actions and focus.
- **Ocean:** desaturated blue `#4f7880` for supporting accents.
- **Tussock:** warm gold `#c7a56a` used sparingly.
- **Shell / mist / stone:** warm off-whites `#f5f1e9`, `#e8ece8`, `#d7d2c8` for quiet surfaces.
- Large photography and neutral space carry the page. No arbitrary gradients or purple AI styling.

## Spacing and composition

- Use a 12-column desktop grid, editorial offsets and mixed image proportions instead of repetitive equal cards.
- Section spacing: 80–128px desktop, 56–80px tablet, 48–64px mobile.
- Content width tops out near 1280px; reading measures stay between 55 and 72 characters.
- Tablet is a deliberate two-column editorial canvas, not widened mobile.
- Mobile prioritises one compelling image, one clear action and one readable content group at a time.

## Photography

- Treat images as structure: edge-to-edge hero, staggered destination mosaic, full-bleed concierge panel and generous property frames.
- Prefer atmospheric, place-specific landscape and hospitality images with natural light and human scale.
- Maintain stable aspect ratios and intentional focal positions. Hero images use priority loading; below-fold imagery is responsive and lazy.
- Attribution remains available but visually quiet.

## Cards, radius and elevation

- Most editorial stories are not boxed. Use image + typography with whitespace.
- Property cards use one restrained 18px radius on photography; content sits directly below or beside it.
- Search and transactional controls may use 14–18px radii for comfort. Avoid pill shapes except compact filters or icon controls.
- Use borders or a soft low shadow, rarely both. Elevation signals active search, sheets and sticky booking actions—not decoration.

## Icons and controls

- Use a consistent line-icon vocabulary through the existing app and CSS; never emoji or decorative icon tiles.
- Minimum touch target is 44px. Focus rings remain high-contrast and visible.
- Desktop search is a floating horizontal planner. Mobile search opens a dedicated full-screen planner sheet rather than compressing desktop fields.

## Motion

- 160–360ms transitions for image scale, menu/search opening, save feedback and section reveal.
- No parallax. No motion that competes with reading or booking.
- `prefers-reduced-motion` removes transforms and nonessential animation.

## Route composition

- **Homepage:** cinematic hero + integrated search, destination mosaic, travel-by-feeling, featured stays, concierge preview, editorial journeys, trust and newsletter.
- **Destination:** image-led hero, concise orientation, highlights, seasonal guidance, places to stay, map hook, suggested itinerary, stories and concierge prompt.
- **Stay results:** clear search context, compact desktop filters, mobile filter sheet, photographic offers, transparent price/cancellation hierarchy and map hook.
- **Trips:** visual trip cards and a day-by-day itinerary rhythm; no admin-table styling.
- **Concierge:** calm two-column planning studio with prompt starters and travel objects inside the conversation.

## Reference principles

- Tourism New Zealand demonstrates place-led discovery and intent/category pathways: https://www.newzealand.com/int/
- Its popular-places structure supports locally specific destination storytelling: https://www.newzealand.com/int/popular-places/
- Hospitality redesign work reinforces photography as intent, not decoration, while preserving a clear booking path: https://andfelix.com/portfolio/the-st-regis.html
- Premium travel guidance consistently favours restraint, deliberate typography, specific copy and first-class mobile composition over template density: https://wedoworldwide.com/blog/luxury-vacation-rental-websites-brand

These are pattern references only. The visual language and composition remain original to Aotearoa Trails.
