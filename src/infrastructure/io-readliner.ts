import * as readline from 'readline';
import { ReadLiner } from './readliner.interface';

export class IOReadliner implements ReadLiner {

  private rl: readline.Interface

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: ''
    });
  }

  run({ onLine }: { onLine: (line: string) => string | undefined }) {
    this.rl.prompt();

    this.rl.on('line', (input) => {
      const text = input.trim();

      if (text.length === 0) {
        this.rl.close();
        return;
      }

      const output = onLine(input)

      if (output)
        console.log(output);

      this.rl.prompt();
    });

    this.rl.on('close', () => {
      process.exit(0);
    });
  }
}