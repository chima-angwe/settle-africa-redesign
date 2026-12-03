export const profileKeys = {
  all: ["profile"] as const,
  business: () => [...profileKeys.all, "business"] as const,
};
