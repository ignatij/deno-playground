import { Immutable } from "./utils.ts";
import * as R from 'ramda'

export type Person = {
  name: string;
  profession: string;
};
export const obj: Immutable<Person> = {
  name: "dadin",
  profession: "piannist",
};


const res = R.filter((x: number) => x > 1)([1, 2, 3]);
console.log(res);
