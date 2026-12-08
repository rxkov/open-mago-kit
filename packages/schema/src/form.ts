/**
 * @file packages/schema/src/form.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Form from "./form.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { ascending } from "./identifier.js"
import { NonNegativeInt, optional, statics } from "./schema.js"

const IDSchema = Schema.String.check(Schema.isStartingWith("frm_")).pipe(
  Schema.brand("Form.ID"),
  Schema.annotate({ identifier: "Form.ID" }),
)

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = IDSchema.pipe(
  statics((schema: typeof IDSchema) => ({ create: (id?: string) => schema.make(id ?? "frm_" + ascending()) })),
)
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Metadata — documented for Open MAGO Kit API/type reference. */
export const Metadata = Schema.Record(Schema.String, Schema.Unknown).annotate({ identifier: "Form.Metadata" })
/** Metadata — documented for Open MAGO Kit API/type reference. */
export type Metadata = typeof Metadata.Type

/** Option — documented for Open MAGO Kit API/type reference. */
export const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  description: Schema.String.pipe(optional),
}).annotate({ identifier: "Form.Option" })
/** Option — documented for Open MAGO Kit API/type reference. */
export interface Option extends Schema.Schema.Type<typeof Option> {}

// One visibility condition on a field. A field's `when` is a list of conditions that must all
// hold (AND) against the current answers for the field to be active. Semantics:
// - `value` must match the referenced field's type; against a multiselect answer, `eq` means
//   "selection includes value" and `neq` means "selection does not include value".
// - An unanswered referenced field makes the condition false for both ops.
// - `key` must reference a field defined earlier in the form's field list.
// Inactive fields are neither required nor answerable.
/** When — documented for Open MAGO Kit API/type reference. */
export const When = Schema.Struct({
  key: Schema.String,
  op: Schema.Literals(["eq", "neq"]),
  value: Schema.Union([Schema.String, Schema.Number, Schema.Boolean]),
}).annotate({ identifier: "Form.When" })
/** When — documented for Open MAGO Kit API/type reference. */
export interface When extends Schema.Schema.Type<typeof When> {}

const FieldBase = {
  key: Schema.String,
  title: Schema.String.pipe(optional),
  description: Schema.String.pipe(optional),
  required: Schema.Boolean.pipe(optional),
  hidden: Schema.Boolean.pipe(optional).annotate({
    description: "Skip the interactive authentication prompt and use the default unless an answer is supplied",
  }),
  when: Schema.Array(When).pipe(optional),
}

/** StringField — documented for Open MAGO Kit API/type reference. */
export const StringField = Schema.Struct({
  ...FieldBase,
  type: Schema.Literal("string"),
  format: Schema.Literals(["email", "uri", "date", "date-time"]).pipe(optional),
  minLength: NonNegativeInt.pipe(optional),
  maxLength: NonNegativeInt.pipe(optional),
  pattern: Schema.String.pipe(optional),
  placeholder: Schema.String.pipe(optional),
  default: Schema.String.pipe(optional),
  options: Schema.Array(Option).pipe(optional),
  custom: Schema.Boolean.pipe(optional),
}).annotate({ identifier: "Form.StringField" })
/** StringField — documented for Open MAGO Kit API/type reference. */
export interface StringField extends Schema.Schema.Type<typeof StringField> {}

/** NumberField — documented for Open MAGO Kit API/type reference. */
export const NumberField = Schema.Struct({
  ...FieldBase,
  type: Schema.Literal("number"),
  minimum: Schema.Number.pipe(optional),
  maximum: Schema.Number.pipe(optional),
  default: Schema.Number.pipe(optional),
}).annotate({ identifier: "Form.NumberField" })
/** NumberField — documented for Open MAGO Kit API/type reference. */
export interface NumberField extends Schema.Schema.Type<typeof NumberField> {}

/** IntegerField — documented for Open MAGO Kit API/type reference. */
export const IntegerField = Schema.Struct({
  ...FieldBase,
  type: Schema.Literal("integer"),
  minimum: Schema.Number.pipe(optional),
  maximum: Schema.Number.pipe(optional),
  default: Schema.Number.pipe(optional),
}).annotate({ identifier: "Form.IntegerField" })
/** IntegerField — documented for Open MAGO Kit API/type reference. */
export interface IntegerField extends Schema.Schema.Type<typeof IntegerField> {}

/** BooleanField — documented for Open MAGO Kit API/type reference. */
export const BooleanField = Schema.Struct({
  ...FieldBase,
  type: Schema.Literal("boolean"),
  default: Schema.Boolean.pipe(optional),
}).annotate({ identifier: "Form.BooleanField" })
/** BooleanField — documented for Open MAGO Kit API/type reference. */
export interface BooleanField extends Schema.Schema.Type<typeof BooleanField> {}

/** MultiselectField — documented for Open MAGO Kit API/type reference. */
export const MultiselectField = Schema.Struct({
  ...FieldBase,
  type: Schema.Literal("multiselect"),
  options: Schema.Array(Option),
  minItems: NonNegativeInt.pipe(optional),
  maxItems: NonNegativeInt.pipe(optional),
  custom: Schema.Boolean.pipe(optional),
  default: Schema.Array(Schema.String).pipe(optional),
}).annotate({ identifier: "Form.MultiselectField" })
/** MultiselectField — documented for Open MAGO Kit API/type reference. */
export interface MultiselectField extends Schema.Schema.Type<typeof MultiselectField> {}

/** ExternalField — documented for Open MAGO Kit API/type reference. */
export const ExternalField = Schema.Struct({
  key: Schema.String,
  type: Schema.Literal("external"),
  url: Schema.String,
  title: Schema.String.pipe(optional),
  description: Schema.String.pipe(optional),
}).annotate({ identifier: "Form.ExternalField" })
/** ExternalField — documented for Open MAGO Kit API/type reference. */
export interface ExternalField extends Schema.Schema.Type<typeof ExternalField> {}

/** Field — documented for Open MAGO Kit API/type reference. */
export const Field = Schema.Union([
  StringField,
  NumberField,
  IntegerField,
  BooleanField,
  MultiselectField,
  ExternalField,
]).pipe(Schema.toTaggedUnion("type"), Schema.annotate({ identifier: "Form.Field" }))
/** Field — documented for Open MAGO Kit API/type reference. */
export type Field = StringField | NumberField | IntegerField | BooleanField | MultiselectField | ExternalField

/** Fields — documented for Open MAGO Kit API/type reference. */
export const Fields = Schema.NonEmptyArray(Field).annotate({ identifier: "Form.Fields" })
/** Fields — documented for Open MAGO Kit API/type reference. */
export type Fields = typeof Fields.Type

const InfoBase = {
  id: ID,
  // This should be typed as SessionID. It is a plain string only because MCP elicitation
  // temporarily needs the `"global"` sentinel owner, which is not a real session. Once
  // elicitations can be attributed to real sessions, revert this to SessionID. Do not rely
  // on non-session owners anywhere else.
  sessionID: Schema.String,
  title: Schema.String,
  metadata: Metadata.pipe(optional),
}

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  ...InfoBase,
  fields: Fields,
}).annotate({ identifier: "Form.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** Value — documented for Open MAGO Kit API/type reference. */
export const Value = Schema.Union([Schema.String, Schema.Number, Schema.Boolean, Schema.Array(Schema.String)]).annotate(
  {
    identifier: "Form.Value",
  },
)
/** Value — documented for Open MAGO Kit API/type reference. */
export type Value = typeof Value.Type

/** Answer — documented for Open MAGO Kit API/type reference. */
export const Answer = Schema.Record(Schema.String, Value).annotate({ identifier: "Form.Answer" })
/** Answer — documented for Open MAGO Kit API/type reference. */
export type Answer = typeof Answer.Type

/** State — documented for Open MAGO Kit API/type reference. */
export const State = Schema.Union([
  Schema.Struct({ status: Schema.Literal("pending") }),
  Schema.Struct({ status: Schema.Literal("answered"), answer: Answer }),
  // A message tells the asker why nobody answered, e.g. a non-interactive client.
  Schema.Struct({ status: Schema.Literal("cancelled"), message: Schema.String.pipe(optional) }),
])
  .pipe(Schema.toTaggedUnion("status"))
  .annotate({ identifier: "Form.State" })
/** State — documented for Open MAGO Kit API/type reference. */
export type State = typeof State.Type

/** Detail — documented for Open MAGO Kit API/type reference. */
export const Detail = Schema.Struct({
  ...Info.fields,
  state: State,
}).annotate({ identifier: "Form.Detail" })
/** Detail — documented for Open MAGO Kit API/type reference. */
export interface Detail extends Schema.Schema.Type<typeof Detail> {}

/** Reply — documented for Open MAGO Kit API/type reference. */
export const Reply = Schema.Struct({
  answer: Answer,
}).annotate({ identifier: "Form.Reply" })
/** Reply — documented for Open MAGO Kit API/type reference. */
export interface Reply extends Schema.Schema.Type<typeof Reply> {}

const Created = ephemeral({ type: "form.created", schema: { form: Info } })
const Replied = ephemeral({ type: "form.replied", schema: { id: ID, sessionID: Schema.String, answer: Answer } })
const Cancelled = ephemeral({ type: "form.cancelled", schema: { id: ID, sessionID: Schema.String } })

/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Created, Replied, Cancelled, Definitions: inventory(Created, Replied, Cancelled) }
