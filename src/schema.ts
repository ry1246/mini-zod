export interface Schema<T> {
  parse(input: unknown): T;
}
