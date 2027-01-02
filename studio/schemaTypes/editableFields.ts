// Keep the old fields in the schema so existing documents and references can still be opened.
export function editableFields<Field extends {name: string}>(fields: Field[], names: string[]) {
  return fields.map((field) =>
    names.includes(field.name) ? field : {...field, hidden: true as const, validation: undefined},
  )
}
