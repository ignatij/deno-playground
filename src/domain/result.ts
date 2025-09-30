export type Result<T> =
  | { type: "SUCCESS"; result: T }
  | { type: "ERROR"; reason: string };

export const success = <T>(result: T): Result<T> => ({
  type: "SUCCESS",
  result,
});

export const error = <T = never>(reason: string): Result<T> => ({
  type: "ERROR",
  reason,
});

export const getOrThrow = <T>(res: Result<T>): T => {
  if (res.type === "ERROR") {
    throw new Error(res.reason);
  }
  return res.result;
};
