import { setAuthTokenGetter } from "@workspace/api-client-react";

export function initAuth() {
  setAuthTokenGetter(() => getToken());
}

export function setToken(token: string) {
  localStorage.setItem("agrisetu_token", token);
}

export function getToken() {
  return localStorage.getItem("agrisetu_token");
}

export function clearToken() {
  localStorage.removeItem("agrisetu_token");
}
