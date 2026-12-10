import screeps from "@admon-dev/rollup-plugin-screeps";
import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import clear from "rollup-plugin-clear";
import typescript from "rollup-plugin-typescript2";

const destination = process.env.DEST;

if (!destination) {
  console.log("No destination specified - code will be compiled but not uploaded");
}

export default {
  input: "src/main.ts",
  output: {
    file: "C:/Users/McSim/AppData/Local/Screeps/scripts/127_0_0_1___21025/default/main.js",
    format: "cjs",
    sourcemap: true
  },
  plugins: [
    clear({ targets: ["dist"] }),
    resolve({ rootDir: "src" }),
    commonjs(),
    typescript({ tsconfig: "./tsconfig.json", include: ["**/*.ts"], exclude: [], clean: true }),
    ...(destination ? [screeps({ config: "./screeps.json", destination })] : [])
  ]
};
