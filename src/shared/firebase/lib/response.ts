import type { ErrorResponse, SuccessResponse } from "./utility-types";

const extractErrMsg = (e: unknown) => {
  return e instanceof Error ? e.message : "Unknown error";
};

export const okResponse = <T>(data: T): SuccessResponse<T> => [data, null];

export const errResponse = (e: unknown): ErrorResponse => [
  null,
  extractErrMsg(e),
];
