import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import rw from "../../messages/rw.json";

export type MessageTree = {
  [key: string]: string | MessageTree;
};

const translations = { en, fr, rw };

export function mergeMessages(
  base: MessageTree,
  overrides: MessageTree,
): MessageTree {
  const merged: MessageTree = { ...base };

  for (const [key, value] of Object.entries(overrides)) {
    const baseValue = merged[key];
    if (
      typeof value === "object" &&
      value !== null &&
      typeof baseValue === "object"
    ) {
      merged[key] = mergeMessages(baseValue, value);
    } else {
      merged[key] = value;
    }
  }

  return merged;
}

export function getMessages(locale: keyof typeof translations): MessageTree {
  return locale === "en" ? en : mergeMessages(en, translations[locale]);
}
