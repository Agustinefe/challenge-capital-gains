export interface ReadLiner {
  run(events: { onLine: (line: string) => string | undefined })
}