import { randomUUID } from "node:crypto"
import { Clock, Effect, Latch } from "effect"
import { eq, sql } from "drizzle-orm"
import { Database } from "./database/database.js"
import { KVTable } from "./kv/sql.js"

const MAX_SLEEP = 30_000
const LEADER_TTL = 2 * MAX_SLEEP
const TICK_CONCURRENCY = 4

export type TaskStatus = "pending" | "running" | "done" | "failed" | "paused"
export type TaskPriority = "low" | "medium" | "high" | "critical"

export type TaskDef = Readonly<{
  id: string
  type: "shell" | "code" | "prompt" | "admin"
  payload: unknown
  status: TaskStatus
  retries: number
  maxRetries: number
  dueAt: number | null
  expiresAt: number | null
  priority: TaskPriority
  stepCount: number
  maxSteps: number | null
}>

export type RalphService = {
  wake: (task: TaskDef) => Effect.Effect<void>
  interrupt: () => Effect.Effect<void>
  awaitIdle: Effect.Effect<void>
  activeCount: Effect.Effect<number>
  peek: Effect.Effect<TaskDef | undefined>
  remove: (id: string) => Effect.Effect<void>
  ralphLoop: Effect.Effect<void>
}

export function createRalfService(database: Database.Interface): RalphService {
  const ownerID = randomUUID()
  const LEADER_KEY = "ralph:leader"

  let queue: TaskDef[] = []
  const running = new Set<string>()
  let doorbell = Effect.runSync(Latch.make())

  const claimLeader = (now: number) =>
    Effect.gen(function* () {
      const row = yield* database.db
        .select()
        .from(KVTable)
        .where(eq(KVTable.key, LEADER_KEY))
        .get()
      if (typeof row?.value === "string") {
        const parsed = JSON.parse(row.value) as { owner?: string; expiresAt?: number }
        if (parsed.owner && parsed.owner !== ownerID && (parsed.expiresAt ?? 0) > now) return false
      }
      const value = JSON.stringify({ owner: ownerID, expiresAt: now + LEADER_TTL })
      yield* database.db
        .insert(KVTable)
        .values({ key: LEADER_KEY, value })
        .onConflictDoUpdate({
          target: KVTable.key,
          set: { value },
          where: sql`(${KVTable.value} IS NULL OR ${KVTable.value} = '' OR json_extract(${KVTable.value}, '$.expiresAt') <= ${now} OR json_extract(${KVTable.value}, '$.owner') = ${ownerID})`,
        })
      const check = yield* database.db
        .select()
        .from(KVTable)
        .where(eq(KVTable.key, LEADER_KEY))
        .get()
      if (typeof check?.value !== "string") return false
      const next = JSON.parse(check.value) as { owner?: string }
      return next.owner === ownerID
    })

  const completeTask = (id: string, status: TaskStatus) =>
    Effect.sync(() => {
      queue = queue.map((item) => (item.id === id ? { ...item, status } : item))
      running.delete(id)
    })

  const runTask = (task: TaskDef, now: number) =>
    Effect.gen(function* () {
      if (task.expiresAt !== null && now > task.expiresAt) {
        yield* completeTask(task.id, "failed")
        return
      }
      if (task.maxSteps !== null && task.stepCount >= task.maxSteps) {
        yield* completeTask(task.id, "done")
        return
      }
      running.add(task.id)
      const steps = task.maxSteps === null ? 1 : Math.max(1, task.maxSteps - task.stepCount)
      let stepCount = task.stepCount
      for (let i = 0; i < steps; i++) {
        stepCount += 1
        queue = queue.map((item) => (item.id === task.id ? { ...item, status: "running", stepCount } : item))
      }
      yield* completeTask(task.id, "done")
    }).pipe(
      Effect.catch(() =>
        Effect.sync(() => {
          const current = queue.find((item) => item.id === task.id)
          if (!current) return
          const retries = current.retries + 1
          if (retries <= current.maxRetries) {
            queue = queue.map((item) =>
              item.id === task.id ? { ...item, status: "pending", retries } : item,
            )
            running.delete(task.id)
            return
          }
          queue = queue.map((item) =>
            item.id === task.id ? { ...item, status: "failed", retries } : item,
          )
          running.delete(task.id)
        }),
      ),
    )

  const ralphLoop = Effect.gen(function* () {
    while (true) {
      const now = yield* Clock.currentTimeMillis
      const leader = yield* claimLeader(Number(now)).pipe(Effect.orDie)
      if (!leader) {
        yield* doorbell.await.pipe(Effect.timeoutOption(MAX_SLEEP))
        doorbell = yield* Latch.make()
        continue
      }
      const due = queue
        .filter((task) => task.status === "pending")
        .filter((task) => task.dueAt === null || task.dueAt <= Number(now))
        .slice(0, TICK_CONCURRENCY)

      if (due.length === 0) {
        yield* doorbell.await.pipe(Effect.timeoutOption(MAX_SLEEP))
        doorbell = yield* Latch.make()
        continue
      }

      yield* Effect.forEach(due, (task) => runTask(task, Number(now)), { concurrency: TICK_CONCURRENCY })
      yield* Effect.sleep("50 millis")
    }
  })

  const wake = (task: TaskDef) =>
    Effect.gen(function* () {
      const existing = queue.find((item) => item.id === task.id)
      if (existing) return
      queue = [...queue, task]
      yield* doorbell.open
    })

  const interrupt = () =>
    Effect.sync(() => {
      queue = queue.map((task) => (task.status === "running" ? { ...task, status: "paused" } : task))
      running.clear()
    })

  const awaitIdle = Effect.sync(() => {
    if (running.size === 0 && !queue.some((task) => task.status === "pending" || task.status === "running")) return
  })

  const activeCount = Effect.sync(() => running.size)

  const peek = Effect.sync(() => queue.find((task) => task.status === "pending"))

  const remove = (id: string) =>
    Effect.sync(() => {
      queue = queue.filter((task) => task.id !== id)
      running.delete(id)
    })

  return { wake, interrupt, awaitIdle, activeCount, peek, remove, ralphLoop }
}
