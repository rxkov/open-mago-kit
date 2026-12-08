/**
 * @file packages/tui/src/context/runtime.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createComponent, createContext, type JSX, useContext } from "solid-js"

/** TuiHighlight — documented for Open MAGO Kit API/type reference. */
export type TuiHighlight = Readonly<{
  title: string
  body: string
}>

/** TuiApp — documented for Open MAGO Kit API/type reference. */
export type TuiApp = Readonly<{
  name: string
  version: string
  channel: string
  /** The current release's highlights, embedded only in stable release builds. */
  highlights?: ReadonlyArray<TuiHighlight>
}>

/** TuiPaths — documented for Open MAGO Kit API/type reference. */
export type TuiPaths = Readonly<{
  cwd: string
  home: string
  state: string
  worktree: string
}>

/** TuiTerminalEnvironment — documented for Open MAGO Kit API/type reference. */
export type TuiTerminalEnvironment = Readonly<{
  platform: string
  variables?: Readonly<Record<string, string>>
  // The server runs on this machine, so it can read file paths from this terminal.
  localServer?: boolean
}>

/** TuiStartup — documented for Open MAGO Kit API/type reference. */
export type TuiStartup = Readonly<{
  initialRoute?: unknown
  skipInitialLoading: boolean
}>

/** TuiLifecycle — documented for Open MAGO Kit API/type reference. */
export type TuiLifecycle = Readonly<{
  add(finalizer: () => Promise<void>): () => void
}>

const PathsContext = createContext<TuiPaths>()
const AppContext = createContext<TuiApp>()
const TerminalEnvironmentContext = createContext<TuiTerminalEnvironment>()
const StartupContext = createContext<TuiStartup>()
const LifecycleContext = createContext<TuiLifecycle>()

function provider<T>(context: ReturnType<typeof createContext<T>>, value: T, children: () => JSX.Element) {
  return createComponent(context.Provider, {
    value: Object.freeze({ ...value }),
    get children() {
      return children()
    },
  })
}

/** TuiPathsProvider — documented for Open MAGO Kit API/type reference. */
export function TuiPathsProvider(props: { value: TuiPaths; children: JSX.Element }) {
  return provider(PathsContext, props.value, () => props.children)
}

/** TuiAppProvider — documented for Open MAGO Kit API/type reference. */
export function TuiAppProvider(props: { value: TuiApp; children: JSX.Element }) {
  return provider(AppContext, props.value, () => props.children)
}

/** TuiTerminalEnvironmentProvider — documented for Open MAGO Kit API/type reference. */
export function TuiTerminalEnvironmentProvider(props: { value: TuiTerminalEnvironment; children: JSX.Element }) {
  return provider(TerminalEnvironmentContext, props.value, () => props.children)
}

/** TuiStartupProvider — documented for Open MAGO Kit API/type reference. */
export function TuiStartupProvider(props: { value: TuiStartup; children: JSX.Element }) {
  return provider(StartupContext, props.value, () => props.children)
}

/** TuiLifecycleProvider — documented for Open MAGO Kit API/type reference. */
export function TuiLifecycleProvider(props: { value: TuiLifecycle; children: JSX.Element }) {
  return provider(LifecycleContext, props.value, () => props.children)
}

function required<T>(context: ReturnType<typeof createContext<T>>, name: string) {
  const value = useContext(context)
  if (!value) throw new Error(`${name} is missing`)
  return value
}

/** useTuiPaths — documented for Open MAGO Kit API/type reference. */
export function useTuiPaths() {
  return required(PathsContext, "TuiPathsProvider")
}

/** useTuiApp — documented for Open MAGO Kit API/type reference. */
export function useTuiApp() {
  return required(AppContext, "TuiAppProvider")
}

/** useTuiTerminalEnvironment — documented for Open MAGO Kit API/type reference. */
export function useTuiTerminalEnvironment() {
  return required(TerminalEnvironmentContext, "TuiTerminalEnvironmentProvider")
}

/** useTuiStartup — documented for Open MAGO Kit API/type reference. */
export function useTuiStartup() {
  return required(StartupContext, "TuiStartupProvider")
}

/** useTuiLifecycle — documented for Open MAGO Kit API/type reference. */
export function useTuiLifecycle() {
  return required(LifecycleContext, "TuiLifecycleProvider")
}
