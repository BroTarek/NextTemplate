/**
 * What the @modal slot renders when no intercepted route matches
 * (every normal page, and after a hard refresh). Without this file, Next
 * would 404 on refresh because it cannot recover the slot's previous state.
 */
export default function ModalDefault() {
  return null;
}
