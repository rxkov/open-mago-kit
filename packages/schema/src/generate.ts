/**
 * @file packages/schema/src/generate.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Generate from "./generate.js"

import { Schema } from "effect"
import { BlobStore } from "./blob-store.js"
import { descending } from "./identifier.js"
import { Model } from "./model.js"
import { Money } from "./money.js"
import { Base64 } from "./prompt.js"
import { PositiveInt, optional, statics } from "./schema.js"

const description = (text: string) => ({ description: text })

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

/** File — documented for Open MAGO Kit API/type reference. */
export interface File extends Schema.Schema.Type<typeof File> {}
/** File — documented for Open MAGO Kit API/type reference. */
export const File = Schema.Struct({
  data: Base64,
  mime: Schema.String,
  name: Schema.String.pipe(optional),
}).annotate({ identifier: "Generate.File" })

/** ImageFile — documented for Open MAGO Kit API/type reference. */
export interface ImageFile extends Schema.Schema.Type<typeof ImageFile> {}
/** ImageFile — documented for Open MAGO Kit API/type reference. */
export const ImageFile = Schema.Struct({
  ...File.fields,
  mime: Schema.String.check(Schema.isPattern(/^image\//iu)),
}).annotate({ identifier: "Generate.ImageFile" })

/** Usage — documented for Open MAGO Kit API/type reference. */
export interface Usage extends Schema.Schema.Type<typeof Usage> {}
/** Usage — documented for Open MAGO Kit API/type reference. */
export const Usage = Schema.Struct({
  input: Schema.Finite.pipe(optional),
  output: Schema.Finite.pipe(optional),
}).annotate({ identifier: "Generate.Usage", description: "Token counts, when the provider reports them" })

/** Native — documented for Open MAGO Kit API/type reference. */
export const Native = Schema.Record(Schema.String, Schema.Unknown).annotate({
  identifier: "Generate.Native",
  description: "Provider-specific data the shared fields do not cover",
})
/** Native — documented for Open MAGO Kit API/type reference. */
export type Native = typeof Native.Type

// ---------------------------------------------------------------------------
// Image
// ---------------------------------------------------------------------------

/** ImageAspect — documented for Open MAGO Kit API/type reference. */
export type ImageAspect = `${number}:${number}`
// The template literal gives clients the type; the pattern also rejects signs and exponents it would allow.
/** ImageAspect — documented for Open MAGO Kit API/type reference. */
export const ImageAspect: Schema.Codec<ImageAspect> = Schema.TemplateLiteral([Schema.Number, ":", Schema.Number])
  .check(Schema.isPattern(/^\d+(?:\.\d+)?:\d+(?:\.\d+)?$/))
  .annotate({ identifier: "Generate.ImageAspect", description: "Aspect ratio as width:height, for example 16:9" })

/** Open-ended: providers add size tiers beyond these. */
export type ImageResolution = "1K" | "2K" | "4K" | (string & {})
/** ImageResolution — documented for Open MAGO Kit API/type reference. */
export const ImageResolution: Schema.Codec<ImageResolution> = Schema.Union([
  Schema.Literals(["1K", "2K", "4K"]),
  Schema.String,
]).annotate({
  identifier: "Generate.ImageResolution",
  description: "Size tier such as 1K, 2K or 4K; 1K is about as many pixels as 1024x1024 at the requested aspect",
})

/** ImageRequest — documented for Open MAGO Kit API/type reference. */
export interface ImageRequest extends Schema.Schema.Type<typeof ImageRequest> {}
/** ImageRequest — documented for Open MAGO Kit API/type reference. */
export const ImageRequest = Schema.Struct({
  model: Model.Ref,
  prompt: Schema.String,
  images: Schema.Array(File)
    .pipe(optional)
    .annotate(description("Edit sources or style and subject references, in order")),
  n: PositiveInt.pipe(optional).annotate(description("Number of images to generate; defaults to 1")),
  aspect: ImageAspect.pipe(optional),
  resolution: ImageResolution.pipe(optional),
}).annotate({ identifier: "Generate.ImageRequest" })

/** ImageOutput — documented for Open MAGO Kit API/type reference. */
export interface ImageOutput extends Schema.Schema.Type<typeof ImageOutput> {}
/** ImageOutput — documented for Open MAGO Kit API/type reference. */
export const ImageOutput = Schema.Struct({
  type: Schema.Literal("image"),
  ...File.fields,
}).annotate({ identifier: "Generate.ImageOutput" })

/** ImageResult — documented for Open MAGO Kit API/type reference. */
export interface ImageResult extends Schema.Schema.Type<typeof ImageResult> {}
/** ImageResult — documented for Open MAGO Kit API/type reference. */
export const ImageResult = Schema.Struct({
  images: Schema.Array(ImageOutput),
  cost: Money.USD.pipe(optional),
  tokens: Usage.pipe(optional),
  native: Native.pipe(optional),
}).annotate({ identifier: "Generate.ImageResult" })

// ---------------------------------------------------------------------------
// Video
// ---------------------------------------------------------------------------

// Strict, because the server names files after it.
/** VideoID — documented for Open MAGO Kit API/type reference. */
export const VideoID = Schema.String.check(Schema.isPattern(/^video_[0-9a-f]{12}[0-9A-Za-z]{14}$/u)).pipe(
  Schema.brand("Generate.VideoID"),
  Schema.annotate({ identifier: "Generate.VideoID" }),
  statics((schema) => ({
    create: () => schema.make("video_" + descending()),
  })),
)
/** VideoID — documented for Open MAGO Kit API/type reference. */
export type VideoID = typeof VideoID.Type

/** VideoAspect — documented for Open MAGO Kit API/type reference. */
export type VideoAspect = `${number}:${number}` | "auto"
/** VideoAspect — documented for Open MAGO Kit API/type reference. */
export const VideoAspect: Schema.Codec<VideoAspect> = Schema.Union([ImageAspect, Schema.Literal("auto")]).annotate({
  identifier: "Generate.VideoAspect",
  description: "Aspect ratio as width:height, or auto to follow the start image",
})

/** VideoResolution — documented for Open MAGO Kit API/type reference. */
export type VideoResolution = "480p" | "720p" | "1080p" | "4k" | (string & {})
/** VideoResolution — documented for Open MAGO Kit API/type reference. */
export const VideoResolution: Schema.Codec<VideoResolution> = Schema.Union([
  Schema.Literals(["480p", "720p", "1080p", "4k"]),
  Schema.String,
]).annotate({ identifier: "Generate.VideoResolution" })

/** VideoRequest — documented for Open MAGO Kit API/type reference. */
export interface VideoRequest extends Schema.Schema.Type<typeof VideoRequest> {}
/** VideoRequest — documented for Open MAGO Kit API/type reference. */
export const VideoRequest = Schema.Struct({
  model: Model.Ref,
  prompt: Schema.String,
  start: ImageFile.pipe(optional).annotate(description("Image the video starts on exactly")),
  end: ImageFile.pipe(optional).annotate(description("Image the video ends on exactly")),
  references: Schema.Array(File)
    .pipe(optional)
    .annotate(description("Images, videos or audio that guide the subject or style without pinning a frame")),
  duration: PositiveInt.pipe(optional).annotate(description("Length in seconds")),
  aspect: VideoAspect.pipe(optional),
  resolution: VideoResolution.pipe(optional),
  sound: Schema.Boolean.pipe(optional).annotate(
    description("Whether the video has a generated soundtrack; unset leaves the model's default"),
  ),
}).annotate({ identifier: "Generate.VideoRequest" })

/** VideoErrorReason — documented for Open MAGO Kit API/type reference. */
export const VideoErrorReason = Schema.Literals(["failed", "cancelled", "expired", "unknown"]).annotate({
  identifier: "Generate.VideoErrorReason",
  description:
    "failed: the provider failed the job. cancelled: the provider cancelled it. expired: the provider expired it. unknown: the provider gave no result in time",
})
/** VideoErrorReason — documented for Open MAGO Kit API/type reference. */
export type VideoErrorReason = typeof VideoErrorReason.Type

/** VideoRunning — documented for Open MAGO Kit API/type reference. */
export interface VideoRunning extends Schema.Schema.Type<typeof VideoRunning> {}
/** VideoRunning — documented for Open MAGO Kit API/type reference. */
export const VideoRunning = Schema.Struct({
  id: VideoID,
  status: Schema.Literal("running"),
}).annotate({ identifier: "Generate.VideoRunning" })

/** VideoCompleted — documented for Open MAGO Kit API/type reference. */
export interface VideoCompleted extends Schema.Schema.Type<typeof VideoCompleted> {}
/** VideoCompleted — documented for Open MAGO Kit API/type reference. */
export const VideoCompleted = Schema.Struct({
  id: VideoID,
  status: Schema.Literal("completed"),
  blobs: Schema.Array(BlobStore.Info).annotate(
    description("The finished videos, usually one. Read each with GET /api/experimental/blob/:id"),
  ),
}).annotate({ identifier: "Generate.VideoCompleted" })

/** VideoError — documented for Open MAGO Kit API/type reference. */
export interface VideoError extends Schema.Schema.Type<typeof VideoError> {}
/** VideoError — documented for Open MAGO Kit API/type reference. */
export const VideoError = Schema.Struct({
  id: VideoID,
  status: Schema.Literal("error"),
  error: Schema.String,
  reason: VideoErrorReason,
}).annotate({ identifier: "Generate.VideoError" })

/** VideoJob — documented for Open MAGO Kit API/type reference. */
export type VideoJob = VideoRunning | VideoCompleted | VideoError
/** VideoJob — documented for Open MAGO Kit API/type reference. */
export const VideoJob = Schema.Union([VideoRunning, VideoCompleted, VideoError]).annotate({
  identifier: "Generate.VideoJob",
})

// ---------------------------------------------------------------------------
// Decisions
// ---------------------------------------------------------------------------

/** DecisionTextPart — documented for Open MAGO Kit API/type reference. */
export interface DecisionTextPart extends Schema.Schema.Type<typeof DecisionTextPart> {}
/** DecisionTextPart — documented for Open MAGO Kit API/type reference. */
export const DecisionTextPart = Schema.Struct({ type: Schema.Literal("text"), text: Schema.String }).annotate({
  identifier: "Generate.DecisionTextPart",
})

/** DecisionJsonPart — documented for Open MAGO Kit API/type reference. */
export interface DecisionJsonPart extends Schema.Schema.Type<typeof DecisionJsonPart> {}
/** DecisionJsonPart — documented for Open MAGO Kit API/type reference. */
export const DecisionJsonPart = Schema.Struct({ type: Schema.Literal("json"), value: Schema.Json }).annotate({
  identifier: "Generate.DecisionJsonPart",
})

/** DecisionFilePart — documented for Open MAGO Kit API/type reference. */
export interface DecisionFilePart extends Schema.Schema.Type<typeof DecisionFilePart> {}
/** DecisionFilePart — documented for Open MAGO Kit API/type reference. */
export const DecisionFilePart = Schema.Struct({
  type: Schema.Literal("file"),
  ...File.fields,
}).annotate({ identifier: "Generate.DecisionFilePart" })

/** DecisionPart — documented for Open MAGO Kit API/type reference. */
export type DecisionPart = DecisionTextPart | DecisionJsonPart | DecisionFilePart
/** DecisionPart — documented for Open MAGO Kit API/type reference. */
export const DecisionPart = Schema.Union([DecisionTextPart, DecisionJsonPart, DecisionFilePart]).annotate({
  identifier: "Generate.DecisionPart",
})

/** ChoiceValue — documented for Open MAGO Kit API/type reference. */
export const ChoiceValue = Schema.Union([Schema.String, Schema.Boolean]).annotate({
  identifier: "Generate.ChoiceValue",
  description: 'Choice values are typed: true and "true" are different values',
})
/** ChoiceValue — documented for Open MAGO Kit API/type reference. */
export type ChoiceValue = typeof ChoiceValue.Type

const QuestionName = Schema.String.annotate(description("Unique within the request; echoed on the matching answer"))

/** PredicateQuestion — documented for Open MAGO Kit API/type reference. */
export interface PredicateQuestion extends Schema.Schema.Type<typeof PredicateQuestion> {}
/** PredicateQuestion — documented for Open MAGO Kit API/type reference. */
export const PredicateQuestion = Schema.Struct({
  type: Schema.Literal("predicate"),
  name: QuestionName,
  instructions: Schema.String,
  criteria: Schema.Struct({ true: Schema.String.pipe(optional), false: Schema.String.pipe(optional) })
    .pipe(optional)
    .annotate(description("What counts as true and as false, for statements the instructions alone leave ambiguous")),
}).annotate({ identifier: "Generate.PredicateQuestion", description: "The probability that a statement is true" })

/** ChoiceQuestion — documented for Open MAGO Kit API/type reference. */
export interface ChoiceQuestion extends Schema.Schema.Type<typeof ChoiceQuestion> {}
/** ChoiceQuestion — documented for Open MAGO Kit API/type reference. */
export const ChoiceQuestion = Schema.Struct({
  type: Schema.Literal("choice"),
  name: QuestionName,
  instructions: Schema.String,
  choices: Schema.Array(Schema.Struct({ value: ChoiceValue, description: Schema.String.pipe(optional) })).check(
    Schema.isMinLength(1),
  ),
}).annotate({ identifier: "Generate.ChoiceQuestion", description: "Pick one value from a fixed set" })

/** ScoreQuestion — documented for Open MAGO Kit API/type reference. */
export interface ScoreQuestion extends Schema.Schema.Type<typeof ScoreQuestion> {}
/** ScoreQuestion — documented for Open MAGO Kit API/type reference. */
export const ScoreQuestion = Schema.Struct({
  type: Schema.Literal("score"),
  name: QuestionName,
  instructions: Schema.String,
  levels: Schema.Array(Schema.Struct({ label: Schema.String, description: Schema.String.pipe(optional) })).check(
    Schema.isMinLength(1),
  ),
}).annotate({ identifier: "Generate.ScoreQuestion", description: "Place the input on ordered levels, lowest first" })

/** DecisionQuestion — documented for Open MAGO Kit API/type reference. */
export type DecisionQuestion = PredicateQuestion | ChoiceQuestion | ScoreQuestion
/** DecisionQuestion — documented for Open MAGO Kit API/type reference. */
export const DecisionQuestion = Schema.Union([PredicateQuestion, ChoiceQuestion, ScoreQuestion]).annotate({
  identifier: "Generate.DecisionQuestion",
})

/** DecisionRequest — documented for Open MAGO Kit API/type reference. */
export interface DecisionRequest extends Schema.Schema.Type<typeof DecisionRequest> {}
/** DecisionRequest — documented for Open MAGO Kit API/type reference. */
export const DecisionRequest = Schema.Struct({
  model: Model.Ref,
  input: Schema.Array(DecisionPart).annotate(description("The evidence every question is asked about, in order")),
  questions: Schema.Array(DecisionQuestion)
    .check(Schema.isMinLength(1))
    .annotate(description("Question names must be unique; duplicates fail with InvalidRequestError")),
}).annotate({ identifier: "Generate.DecisionRequest" })

const Probability = Schema.Finite.check(Schema.isBetween({ minimum: 0, maximum: 1 }))

/** PredicateAnswer — documented for Open MAGO Kit API/type reference. */
export interface PredicateAnswer extends Schema.Schema.Type<typeof PredicateAnswer> {}
/** PredicateAnswer — documented for Open MAGO Kit API/type reference. */
export const PredicateAnswer = Schema.Struct({
  type: Schema.Literal("predicate"),
  name: Schema.String,
  probability: Probability,
}).annotate({ identifier: "Generate.PredicateAnswer" })

/** ChoiceAnswer — documented for Open MAGO Kit API/type reference. */
export interface ChoiceAnswer extends Schema.Schema.Type<typeof ChoiceAnswer> {}
/** ChoiceAnswer — documented for Open MAGO Kit API/type reference. */
export const ChoiceAnswer = Schema.Struct({
  type: Schema.Literal("choice"),
  name: Schema.String,
  choice: ChoiceValue,
  probabilities: Schema.Array(Schema.Struct({ value: ChoiceValue, probability: Probability })),
  confidence: Probability,
}).annotate({ identifier: "Generate.ChoiceAnswer" })

/** ScoreAnswer — documented for Open MAGO Kit API/type reference. */
export interface ScoreAnswer extends Schema.Schema.Type<typeof ScoreAnswer> {}
/** ScoreAnswer — documented for Open MAGO Kit API/type reference. */
export const ScoreAnswer = Schema.Struct({
  type: Schema.Literal("score"),
  name: Schema.String,
  score: Schema.Finite.annotate(description("Probability-weighted level index, so it can fall between levels")),
  probabilities: Schema.Array(Schema.Struct({ value: Schema.Int, label: Schema.String, probability: Probability })),
  confidence: Probability,
}).annotate({ identifier: "Generate.ScoreAnswer" })

/** ErrorAnswer — documented for Open MAGO Kit API/type reference. */
export interface ErrorAnswer extends Schema.Schema.Type<typeof ErrorAnswer> {}
/** ErrorAnswer — documented for Open MAGO Kit API/type reference. */
export const ErrorAnswer = Schema.Struct({
  type: Schema.Literal("error"),
  name: Schema.String,
  reason: Schema.String.annotate(description("Why the question has no answer, for example refusal")),
  message: Schema.String.pipe(optional),
}).annotate({
  identifier: "Generate.ErrorAnswer",
  description: "This one question has no answer; the other answers still came back",
})

/** DecisionAnswer — documented for Open MAGO Kit API/type reference. */
export type DecisionAnswer = PredicateAnswer | ChoiceAnswer | ScoreAnswer | ErrorAnswer
/** DecisionAnswer — documented for Open MAGO Kit API/type reference. */
export const DecisionAnswer = Schema.Union([PredicateAnswer, ChoiceAnswer, ScoreAnswer, ErrorAnswer]).annotate({
  identifier: "Generate.DecisionAnswer",
})

/** DecisionResult — documented for Open MAGO Kit API/type reference. */
export interface DecisionResult extends Schema.Schema.Type<typeof DecisionResult> {}
/** DecisionResult — documented for Open MAGO Kit API/type reference. */
export const DecisionResult = Schema.Struct({
  answers: Schema.Array(DecisionAnswer).annotate(description("One answer per question, in question order")),
  cost: Money.USD.pipe(optional),
  tokens: Usage.pipe(optional),
  native: Native.pipe(optional),
}).annotate({ identifier: "Generate.DecisionResult" })
