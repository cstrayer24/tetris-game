import AI from "./ai.js";
import { grid } from "./grid.js";

type InputMap = { [key: string]: boolean };
class InputManager {
  protected holdRestrictedInputs: InputMap;
  protected downInputs: InputMap;
  protected inputCb: (input: string, arg: any) => any;
  protected arg: any;
  protected inputQueue: string[];
  protected isAsync: boolean;
  protected is_holding_restricted_key(input: string) {
    return this.holdRestrictedInputs[input] && this.downInputs[input];
  }
  private sync_handler(ev: KeyboardEvent) {
    if (ev.ctrlKey || ev.altKey || ev.metaKey) {
      return;
    }
    ev.preventDefault();
    this.inputQueue.unshift(ev.key);
  }

  private async_handler(ev: KeyboardEvent) {
    if (ev.ctrlKey || ev.altKey || ev.metaKey) {
      return;
    }
    ev.preventDefault();

    this.inputCb(ev.key, this.arg);
  }
  constructor(inputCb: (input: string, arg: any) => any, arg: any) {
    this.inputCb = inputCb;
    this.inputQueue = new Array();
    this.arg = arg;
    this.holdRestrictedInputs = {};
    this.downInputs = {};
    this.isAsync = false;
    window.onkeydown = (ev: KeyboardEvent) => this.sync_handler(ev);
    window.onkeyup = (ev: KeyboardEvent) => {
      if (this.holdRestrictedInputs[ev.key] && this.downInputs[ev.key]) {
        this.downInputs[ev.key] = false;
      }
    };
  }
  async_on() {
    this.isAsync = true;
    window.onkeydown = this.async_handler;
    return this;
  }

  async_off() {
    this.isAsync = false;
    window.onkeydown = this.sync_handler;
    return this;
  }
  restrict_hold(inputs: string[]) {
    for (let i = 0; i < inputs.length; i++) {
      this.holdRestrictedInputs[inputs[i]] = true;
    }
    return this;
  }
  update() {
    const currentInput = this.inputQueue.pop();
    if (currentInput === undefined) {
      return;
    }
    if (this.is_holding_restricted_key(currentInput)) {
      return this;
    }
    if (this.holdRestrictedInputs[currentInput]) {
      this.downInputs[currentInput] = true;
    }

    this.inputCb(currentInput, this.arg);

    return this;
  }
}

class AiInputManager extends InputManager {
  private training: boolean;
  private ai_grid: grid;
  private ai: AI;
  constructor(inputCb: (input: string, arg: any) => any, arg: any) {
    super(inputCb, arg);
    this.training = false;
  }
  start_training(ai: AI, ai_grid: grid): this {
    this.training = true;
    this.ai = ai;
    this.ai_grid = ai_grid;
    return this;
  }

  start_playing(ai: AI, ai_grid: grid): this {
    this.training = false;
    this.ai = ai;
    this.ai_grid = ai_grid;
    return this;
  }
  update(): this {
    if (this.training) {
      const current_input = this.inputQueue.pop();
      if (current_input === undefined) {
        return this;
      }
      this.ai.train(this.ai_grid, current_input);
      this.inputCb(current_input, this.arg);
      return this;
    }

    this.ai.eval(this.ai_grid, (ev) => {
      this.inputCb(JSON.parse(ev.data).data.input, this.arg);
    });
    return this;
  }
  async_on(): this {
    this.isAsync = false;
    return this;
  }
  async_off(): this {
    this.isAsync = false;
    return this;
  }
}
export { InputManager, AiInputManager };
export type { InputMap };
