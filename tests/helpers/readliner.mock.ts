import { ReadLiner } from "../../src/infrastructure/readliner.interface";

export class MockReadLiner implements ReadLiner {

  private mockRun: (params: { onLine: (line: string) => string | undefined; }) => void

  constructor(mockRun: (params: { onLine: (line: string) => string | undefined; }) => void) {
    this.mockRun = mockRun
  }

  run(params: { onLine: (line: string) => string | undefined; }) {
    this.mockRun(params)
  }
}