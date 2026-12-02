# Internationalisation and right-to-left layouts

## Where things live

| Concern | File |
|---|---|
| Locales, default locale, RTL list | `i18n/routing.ts` |
| Locale-aware `Link`, `redirect`, `useRouter` | `i18n/navigation.ts` |
| Per-request config (messages, time zone, named formats) | `i18n/request.ts` |
| Messages with ICU plurals | `messages/{en,ar,fr,es}.json` |
| Locale detection + `/ar` prefix handling | `proxy.ts` (next-intl middleware) |
| Type-safe message keys | `global.d.ts` |
| Formatting outside React (exports, charts) | `lib/i18n/format.ts` |
| Time zone rules and conversions | `lib/i18n/timezone.ts`, `components/i18n/TimeZoneSync.tsx` |
| Language picker | `components/i18n/LocaleSwitcher.tsx` |
| Every format in one place | `components/i18n/FormattingShowcase.tsx` (home page) |

## Plurals

English has two plural forms; Arabic has six (`zero`, `one`, `two`, `few`, `many`, `other`).
Never write `count + " users"`. Use ICU messages:

```json
"count": "{count, plural, =0 {لا يوجد مستخدمون} one {مستخدم واحد} two {مستخدمان} few {# مستخدمين} many {# مستخدمًا} other {# مستخدم}}"
```

## RTL checklist

- `<html dir>` is set from the locale in `app/layout.tsx`.
- Use **logical** Tailwind classes. All existing components were converted:

  | Physical (breaks in RTL) | Logical (mirrors automatically) |
  |---|---|
  | `ml-4` / `mr-4` | `ms-4` / `me-4` |
  | `pl-4` / `pr-4` | `ps-4` / `pe-4` |
  | `left-0` / `right-0` | `start-0` / `end-0` |
  | `text-left` / `text-right` | `text-start` / `text-end` |
  | `rounded-l-md` / `border-r` | `rounded-s-md` / `border-e` |

- Directional icons (chevrons, arrows, "back") must flip: `className="rtl:rotate-180"`.
- `space-x-*` does not mirror; prefer `gap-*` in flex/grid.
- `left-1/2 -translate-x-1/2` centring is direction-neutral and was intentionally left alone.
- Numbers, phone numbers, emails and code stay LTR inside RTL text: wrap them in
  `<bdi>` or `<span dir="ltr">`.
- Test with real Arabic strings; they are often 20–30% longer or shorter than English.

## Time zones

Store UTC, display in the viewer's zone, never convert date-only values.
Details and helpers in `lib/i18n/timezone.ts`.
