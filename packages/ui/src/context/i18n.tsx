/**
 * @file packages/ui/src/context/i18n.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createContext, useContext, type Accessor, type ParentProps } from "solid-js"
import { I18nProvider } from "@kobalte/core/i18n"
import { dict as en } from "../i18n/en"
import type { Key, LocaleKey, PluralCategory, PluralKey, PluralLookupKey } from "../i18n/en"

/** UiI18nKey — documented for Open MAGO Kit API/type reference. */
export type UiI18nKey = Key

/** UiI18nPluralKey — documented for Open MAGO Kit API/type reference. */
export type UiI18nPluralKey = PluralKey

/** UiPluralCategory — documented for Open MAGO Kit API/type reference. */
export type UiPluralCategory = PluralCategory

/** UiI18nPluralLookupKey — documented for Open MAGO Kit API/type reference. */
export type UiI18nPluralLookupKey = PluralLookupKey

/** UiI18nLocaleKey — documented for Open MAGO Kit API/type reference. */
export type UiI18nLocaleKey = LocaleKey

type UiTranslationKey<Value extends string> = Value extends UiI18nPluralLookupKey ? never : Value

/** UiI18nOrdinaryKey — documented for Open MAGO Kit API/type reference. */
export type UiI18nOrdinaryKey = UiTranslationKey<UiI18nKey>

/** UiI18nParams — documented for Open MAGO Kit API/type reference. */
export type UiI18nParams = Record<string, string | number | boolean>

/** UiTranslate — documented for Open MAGO Kit API/type reference. */
export type UiTranslate = <Value extends string>(key: UiTranslationKey<Value>, params?: UiI18nParams) => string

/** UiI18nSource — documented for Open MAGO Kit API/type reference. */
export type UiI18nSource = {
  locale: Accessor<string>
  layoutLocale?: Accessor<string>
  t: UiTranslate
  plural: (key: UiI18nPluralKey, count: number, params?: UiI18nParams) => string
  pluralForm?: (key: UiI18nPluralKey, category: UiPluralCategory, params?: UiI18nParams) => string
}

/** UiI18n — documented for Open MAGO Kit API/type reference. */
export type UiI18n = UiI18nSource & {
  /** Preserve runtime-generated English copy while using the keyed dictionary for every other locale. */
  tDynamic: (key: UiI18nOrdinaryKey, source: string, params?: UiI18nParams) => string
  list: (items: readonly string[]) => string
  listSeparator: (index: number, count: number) => string
}

const rules = new Map<string, Intl.PluralRules>()

/** pluralCategory — documented for Open MAGO Kit API/type reference. */
export function pluralCategory(locale: string, count: number): UiPluralCategory {
  const cached = rules.get(locale)

  if (cached) return cached.select(count)
  const next = new Intl.PluralRules(locale)

  if (rules.size >= 32) rules.delete(rules.keys().next().value!)
  rules.set(locale, next)

  return next.select(count)
}

/** pluralKey — documented for Open MAGO Kit API/type reference. */
export function pluralKey(key: UiI18nPluralKey, category: UiPluralCategory) {
  // SAFETY: `PluralKey` names a base whose `.one`/`.other` forms exist, so `${key}.${category}` is a lookup key.
  return `${key}.${category}` as UiI18nPluralLookupKey
}

/** localizedListSeparator — documented for Open MAGO Kit API/type reference. */
export function localizedListSeparator(locale: string, index: number, count: number) {
  if (index <= 0 || index >= count) return ""

  const parts = new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).formatToParts(
    Array.from({ length: count }, (_, item) => String(item)),
  )

  const current = parts.findIndex((part) => part.type === "element" && part.value === String(index))

  const previous = parts.findLastIndex(
    (part, partIndex) => partIndex < current && part.type === "element" && part.value === String(index - 1),
  )

  return parts
    .slice(previous + 1, current)
    .map((part) => part.value)
    .join("")
}

/** resolveTemplate — documented for Open MAGO Kit API/type reference. */
export function resolveTemplate(text: string, params?: UiI18nParams) {
  if (!params) return text

  return text.replace(/{{\s*([^}]+?)\s*}}/g, (_, rawKey) => {
    const key = String(rawKey)
    const value = params[key]

    return value === undefined ? "" : String(value)
  })
}

/** createUiI18n — documented for Open MAGO Kit API/type reference. */
export function createUiI18n(source: UiI18nSource): UiI18n {
  return {
    ...source,
    tDynamic: (key, value, params) =>
      source.locale().toLowerCase().split("-")[0] === "en" ? resolveTemplate(value, params) : source.t(key, params),
    // English tool labels intentionally use comma-only lists; the animated count labels use the same punctuation.
    list: (items) =>
      source.locale().toLowerCase().split("-")[0] === "en"
        ? items.join(", ")
        : new Intl.ListFormat(source.locale(), { style: "long", type: "conjunction" }).format(items),
    listSeparator: (index, count) =>
      source.locale().toLowerCase().split("-")[0] === "en"
        ? index > 0 && index < count
          ? ","
          : ""
        : localizedListSeparator(source.locale(), index, count),
  }
}

const fallbackSource: UiI18nSource = {
  locale: () => "en",
  t: (key, params) => {
    // SAFETY: the fallback source only translates keys from the UI dictionary; any other key falls back to itself.
    const value = en[key as UiI18nKey] ?? String(key)

    return resolveTemplate(value, params)
  },
  plural: (key, count, params) =>
    fallback.pluralForm!(key, pluralCategory(fallback.locale(), count), { ...params, count }),
  pluralForm: (key, category, params) => {
    // SAFETY: locale keys are a subset of the dictionary keys, and every value is a string.
    const values = en as Partial<Record<UiI18nLocaleKey, string>>
    const value = values[pluralKey(key, category)] ?? values[`${key}.other`] ?? `${key}.other`

    return resolveTemplate(value, params)
  },
}

const fallback = createUiI18n(fallbackSource)

const Context = createContext<UiI18n>(fallback)

function UiI18nProvider(props: ParentProps<{ value: UiI18nSource }>) {
  const value = createUiI18n(props.value)

  return (
    <I18nProvider locale={(value.layoutLocale ?? value.locale)()}>
      <Context.Provider value={value}>{props.children}</Context.Provider>
    </I18nProvider>
  )
}

/** export — documented for Open MAGO Kit API/type reference. */
export { UiI18nProvider as I18nProvider }

/** useI18n — documented for Open MAGO Kit API/type reference. */
export function useI18n() {
  return useContext(Context)
}
