import { meta as Badge } from "./components/Badge.meta.ts";
import { meta as Button } from "./components/Button.meta.ts";
import { meta as Card } from "./components/Card.meta.ts";
import { meta as Figure } from "./components/Figure.meta.ts";
import { meta as Grid } from "./components/Grid.meta.ts";
import { meta as Input } from "./components/Input.meta.ts";
import { meta as ItemCard } from "./components/ItemCard.meta.ts";
import { meta as Link } from "./components/Link.meta.ts";
import { meta as Modal } from "./components/Modal.meta.ts";
import { meta as Stack } from "./components/Stack.meta.ts";
import { meta as Text } from "./components/Text.meta.ts";

export type { ComponentMeta } from "./meta-types.ts";

/** Every public component's agent-facing metadata, in export order. */
export const componentMeta = [Badge, Button, Card, Figure, Grid, Input, ItemCard, Link, Modal, Stack, Text];
