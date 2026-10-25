export type LoginRouteState = "pending" | "show_login" | "redirect_dashboard";

export type LoginRouteInput = {
  isPending: boolean;
  hasUser: boolean;
};

export function resolveLoginRouteState(
  input: LoginRouteInput,
): LoginRouteState {
  if (input.isPending) return "pending";
  return input.hasUser ? "redirect_dashboard" : "show_login";
}
