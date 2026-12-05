import { AIADDRESS, AIPORT } from "./constants.js";
import { grid } from "./grid.js";
import { InputMap } from "./input.js";

function Grid2Data(grid: grid) {
  return grid.map((row) =>
    row.map((blk) => (typeof blk !== "undefined" ? 1 : 0))
  );
}

function InputMap2Data(input: string, inputClasses: string[]) {
  return inputClasses.map((inputClass) => (input === inputClass ? 1 : 0));
}

class AI {
  private sock: WebSocket;
  private inputClasses: string[];
  constructor() {
    this.inputClasses = [
      "ArrowRight",
      "ArrowLeft",
      "ArrowDown",
      "ArrowUp",
      " ",
    ];
    this.sock = new WebSocket(`ws://${AIADDRESS}:${AIPORT}`);
    this.sock.onmessage = (ev) => {
      console.log(ev.data);
    };
  }

  train(grid: grid, input: string) {
    if (!this.inputClasses.includes(input)) {
      return;
    }
    const ai_data = Grid2Data(grid);
    const input_data = InputMap2Data(input, this.inputClasses);
    this.sock.send(
      JSON.stringify({
        type: "train",
        data: { board: ai_data, inputs: input_data },
      })
    );
  }

  eval(grid: grid, msg_handler: (ev: MessageEvent) => any) {
    const ai_data = Grid2Data(grid);
    this.sock.send(JSON.stringify({ type: "eval", data: { board: ai_data } }));
    this.sock.onmessage = msg_handler;
  }
}
export default AI;
