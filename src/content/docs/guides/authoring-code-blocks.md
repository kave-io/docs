---
title: Authoring code blocks
description: Quick reference for writing rich code blocks in Kave docs using Expressive Code.
---

Kave docs use [Expressive Code](https://expressive-code.com/) to render rich, interactive code blocks. Here's a quick cheatsheet for authors.

## Line numbers

Add line numbers by default:

````markdown
```go showLineNumbers
func main() {
  fmt.Println("Hello, Kave!")
}
```
````

## Diff highlighting

Show changes with `diff` indicators:

````markdown
```go
  func main() {
-   fmt.Println("old code")
+   fmt.Println("new code")
  }
```
````

## File titles

Add a title to identify the file:

````markdown
```yaml title="kave.yaml"
version: "1"
agent:
  name: my-agent
```
````

## Collapsible sections

Mark code sections that can be collapsed. Useful for long blocks:

````markdown
```go collapse={8-15}
package main

import "fmt"

func main() {
  fmt.Println("Visible")
  
  // Lines 8-15 are collapsible
  fmt.Println("Hidden by default")
  fmt.Println("...")
  fmt.Println("...")
}
```
````

The syntax is `collapse={startLine-endLine}`. Multiple ranges: `collapse={5-10,20-30}`.

## Combining features

Stack them together:

````markdown
```ts title="agent.ts" showLineNumbers collapse={15-20}
// Your TypeScript code with all features
```
````

## Best practices

- Use file titles for clarity: `title="config.yaml"`
- Show diffs when teaching by example
- Collapse long setup blocks; keep focus on the lesson
- Line numbers help readers reference specific lines in discussions

See [Expressive Code docs](https://expressive-code.com/) for more.
