/**
 * @file packages/sdk/src/opencode.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { PromiseSdk } from "./promise"

/** export — documented for Open MAGO Kit API/type reference. */
export type { LogEntry, LogLevel, LogOptions, LogWriter } from "./logging"

/** CreateOptions — documented for Open MAGO Kit API/type reference. */
export type CreateOptions = PromiseSdk.CreateOptions
/** InstanceOptions — documented for Open MAGO Kit API/type reference. */
export type InstanceOptions = PromiseSdk.InstanceOptions
/** InstanceConfiguration — documented for Open MAGO Kit API/type reference. */
export type InstanceConfiguration = PromiseSdk.InstanceConfiguration
/** Interface — documented for Open MAGO Kit API/type reference. */
export type Interface = PromiseSdk.Interface

/** create — documented for Open MAGO Kit API/type reference. */
export const create = (options: CreateOptions = {}) => PromiseSdk.create(options)
