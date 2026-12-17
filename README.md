# mini-zod

## 概要

[Zod](https://zod.dev/) を参考に自作した、小さなスキーマ検証ライブラリです。スキーマを1つ定義すると、実行時の検証と TypeScript の静的な型の両方が手に入ります。

TypeScript の型推論（ジェネリクス、条件型、`infer`、mapped type、判別可能なユニオン）の理解を深めるために作りました。学習用で、本家の完全な再実装ではありません。違いは [本家 Zod との違い](#本家-zod-との違い) にまとめています。


## 使い方
```ts
import { z } from "mini-zod";

const User = z.object({
  name: z.string(),
  age: z.number().optional(),
  role: z.union([z.literal("admin"), z.literal("member")]),
  tags: z.array(z.string()),
});

type User = z.infer<typeof User>;
// { name: string; age?: number; role: "admin" | "member"; tags: string[] }

const user = User.parse(JSON.parse(input));  // 失敗すると ParseError を投げる
```
例外を使いたくない場合、`safeParse` を使う。`success` で結果の型が絞り込まれる。

```ts
const result = User.safeParse(data);
if (result.success) {
  result.data;  // User
} else {
  result.error.issues;  // Issue[]
}
```

### 対応しているもの
| 種類 | API |
| --- | --- |
| プリミティブ | `z.string()` `z.number()` `z.boolean()` |
| リテラル | `z.literal("admin")` |
| 複合 | `z.object({ ... })` `z.array(schema)` `z.union([a, b, ...])` |
| 修飾 | `.optional()` |
| 型 | `z.infer<typeof schema>` |

`z.number()` は `NaN` を弾きます。


## 型推論の仕組み

### 1. スキーマは「出力の型 `T`」を持つ

全てのスキーマは `Schema<T>` です。`parse` の戻り値の型が `T` になります。

```ts
interface Schema<T> {
  parse(input: unknown): T;
  safeParse(input: unknown): SafeParseResult<T>;
  optional(): Schema<T | undefined>;
}
```

`z.string()` は `Schema<string>`、`z.number()` は `Schema<number>` を返します。`parse` の入力は<br />
`unknown` で、検証を通ったものだけが、`T` として返ります。実行時の検証と静的な型が、<br />
`Schema<T>` という1つの値で結びついています。

### 2. `z.infer` は条件型と `infer` で `T` を取り出す

```ts
type Infer<S extends Schema<unknown>> = S extends Schema<infer T> ? T : never;
```

`S` が `Schema<何か>` の形なら、その「何か」を `T` として取り出します。<br />
`typeof User` を渡すと、`Schema<{ ... }>` から `{ ... }` が出てきます。

### 3. `z.object` は mapped type で shape から型を組み立てる

`shape` の各キーは `Schema<...>` です。`Infer` で各値の型を取り出して、同じキーで並べ直します。
```ts
type InferShape<S extends Shape> = Flatten<
  { [K in keyof S as undefined extends Infer<S[K]> ? never : K]: Infer<S[K]> } &
  { [K in keyof S as undefined extends Infer<S[K]> ? K : never]?: Infer<S[K]> }
>;
```

- `.optional()` は `Schema<T | undefined>` を返します。
- `undefined extends Infer<S[K]>` が真のキーは optional にします（`age?: number`）。
- 真でないキーは必須のままです。
- キーを `as` で振り分ける mapped type を2つ作り、`&` で合成しています。
- 1つの mapped type では、キーごとに `?` を付けるかどうかを切り替えられないからです。

### 4. `z.literal` と `z.union` は型を広げない

```ts
function literal<T extends string | number | boolean>(value: T): Schema<T>
```

`T` が `string | number | boolean` を継承する型パラメータなので、`"admin"` は`string`<br />
に広がらずリテラル型のまま推論されます。

```ts
function union<const T extends readonly [Schema<unknown>, ...Schema<unknown>[]]>(
  options: T,
): Schema<Infer<T[number]>>
```

- `const` 型パラメータで、配列がタプルとして推論されます。
- `T[number]` で各候補のスキーマを取り出し、`Infer` で `T` を取り出します。結果はユニオン型になります。
- `[Schema, ...Schema[]]` の形にして、空配列を型レベルで禁止しています。

### 5. `Flatten` でホバー表示を読みやすくする

合成した型をそのまま出すと、エディタには `InferShape<...>` のままエイリアスが表示されます。

```ts
type Flatten<T> = { [K in keyof T]: T[K] } & {};
```

もう一度 mapped type を通して `& {}` を付けると、展開済みのオブジェクト型が表示されます。

## エラーの扱い

失敗の詳細は `ParseError` の `issues` に入ります。

```ts
type Issue =
  | { code: "invalid_type"; path: PathSegment[]; message: string }
  | { code: "invalid_union"; path: PathSegment[]; message: string; unionIssues: Issue[][] };
```

- **`code` で判別できるユニオン型**です。`switch (issue.code)` で絞り込めます。`never` を使った網羅チェックも効きます。
- **`path`** は失敗した場所です（例：`["user", 0, "name"]`）。ネストした `object` / `array` が内側の `path` の先頭に自分のキーやインデックスを足していきます。
- **複数の失敗をまとめて返します。** 1つ目で止まらず、全ての項目を検証してから、`issues` に並べます。
- **`union` が全部失敗した場合**は、候補ごとの issue を `invalid_union` の `unionIssues` に持たせます。内側の `path` は union からの相対のままです。

## 本家 Zod との違い

mini-zod は学習用で、本家の完全な再実装ではない。

- 定義にないキーは**常に取り除きます**（本家のデフォと同じ）。`passthrough` / `strict` はない
- `refine` / `transform` / `lazy` は未対応
- 対応している型は上の表のものだけ（`enum` `tuple` `record` `date` などはない）
- エラーは `invalid_type` と `invalid_union` のみ
- 実行時の依存はない

## 開発

```sh
npm test             # テスト（vitest run）
npm run typecheck    # 型チェック（tsc --noEmit）。型テストの検証もここ
npm run build        # dist に .js と .d.ts を出力
```

