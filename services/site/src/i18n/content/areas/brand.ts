/**
 * @file services/site/src/i18n/content/areas/brand.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { interpolate } from "~/i18n"
import { english } from "~/i18n/english"
import { brandContent } from "~/lib/brand-content"

/** The Brand page's English copy (its heading ids follow the English in every language). */
export const brandSource = brandContent((key, params) => interpolate(english[key], params))
