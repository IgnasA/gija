# Avatar

Round photo or initials for a person or organisation.

```tsx
import { Avatar } from "@gija/ui";
```

## When to use
- Next to a name, in comments and member lists.

## When not to use
- Do not use for product photos. **Instead:** Use ItemCard or Figure.

## Composition
- Put it in a row Stack with the name, align="center", and set `decorative`.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | `string` | yes |  | Person or organisation. Used for the initials and as the accessible name. |
| `src` | `string` | no |  | Photo or logo. Initials are shown without one. |
| `size` | `"sm" \| "md" \| "lg"` | no | `"md"` |  |
| `decorative` | `boolean` | no | `false` | Hide from screen readers when the name is already written next to it. |
| `className` | `string` | no |  |  |

## Accessibility
- Uses `name` as its text alternative; set `decorative` when the name is visible beside it.

## Examples
### With a name
```tsx
<Stack direction="row" gap={2} align="center"><Avatar name="Ona Petraitė" decorative /><Text>Ona Petraitė</Text></Stack>
```

Related: Stack, Text
