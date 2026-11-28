import {
  type ChangeEvent,
  type JSX,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import localeNames from "@/data/locale-names.json";
import { languageTag, useI18n } from "@/i18n";
import { Input } from "./ui/input";

interface LangInfo {
  code: string;
  native: string;
  english: string;
  label: string;
  labelLocale: string;
}

const FB_ENG_LANGS: Record<string, string> = {
  ba: "Bashkir",
  bn: "Bengali",
  ff: "Fulah",
  mi: "Maori",
  ns: "Northern Sotho",
  ss: "Swati",
  tl: "Tagalog",
};

const FB_LANGS: Record<string, string> = {
  ast: "asturianu",
  ba: "башҡорт теле",
  br: "brezhoneg",
  ceb: "Sinugbuanong Binisaya",
  ff: "Fulfulde",
  fy: "Frysk",
  ht: "Kreyòl ayisyen",
  ilo: "Ilokano",
  ns: "Sepedi",
  oc: "occitan",
  ss: "siSwati",
  tl: "Tagalog",
  tn: "Setswana",
  wo: "Wolof",
};

const CLDR_NAMES: Record<string, Record<string, string>> = localeNames;

function displayNames(locale: string): Intl.DisplayNames | undefined {
  const tag: string = languageTag(locale);
  try {
    if (Intl.DisplayNames.supportedLocalesOf([tag]).length === 0) return undefined;
    return new Intl.DisplayNames([tag], { type: "language", fallback: "none" });
  } catch {
    return undefined;
  }
}

function langName(
  code: string,
  locale: string,
  names: Intl.DisplayNames | undefined,
): string | undefined {
  return names?.of(languageTag(code)) ?? CLDR_NAMES[locale]?.[code];
}

function norm(val: string): string {
  return val.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

interface LangDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  isOpen: boolean;
  onClose: () => void;
}

export default function LangDialog({ dialogRef, isOpen, onClose }: LangDialogProps): JSX.Element {
  const { locale, locales, setLocale, t } = useI18n();
  const [query, setQuery] = useState("");
  const searchRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement>(null);

  const langs: LangInfo[] = useMemo((): LangInfo[] => {
    const selectedNames: Intl.DisplayNames | undefined = displayNames(locale);
    const englishNames: Intl.DisplayNames | undefined = displayNames("en");
    return locales.map((code: string): LangInfo => {
      const native: string = FB_LANGS[code] ?? langName(code, code, displayNames(code)) ?? code;
      const english: string = FB_ENG_LANGS[code] ?? langName(code, "en", englishNames) ?? code;
      const localized: string | undefined =
        langName(code, locale, selectedNames) ?? (code === locale ? FB_LANGS[code] : undefined);
      return {
        code,
        native,
        english,
        label: localized ?? english,
        labelLocale: languageTag(localized ? locale : "en"),
      };
    });
  }, [locale, locales]);

  const normQuery: string = norm(query.trim());
  const filteredLangs: LangInfo[] = langs.filter(
    ({ code, native, english, label }: LangInfo): boolean =>
      norm(`${label} ${native} ${english} ${code}`).includes(normQuery),
  );

  useEffect((): void => {
    if (!isOpen) return;
    setQuery("");
    requestAnimationFrame((): void => searchRef.current?.focus());
  }, [isOpen]);

  const close: () => void = (): void => dialogRef.current?.close();

  const onDialogClick: (event: MouseEvent<HTMLDialogElement>) => void = (
    event: MouseEvent<HTMLDialogElement>,
  ): void => {
    if (event.target !== event.currentTarget) return;
    const box: DOMRect = event.currentTarget.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    ) {
      close();
    }
  };

  const onDialogKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => void = (
    event: KeyboardEvent<HTMLDialogElement>,
  ): void => {
    if (event.key === "Escape") close();
  };

  return (
    <dialog
      id="language-dialog"
      ref={dialogRef}
      className="language-dialog"
      aria-labelledby="language-heading"
      onClose={onClose}
      onClick={onDialogClick}
      onKeyDown={onDialogKeyDown}
    >
      <div className="language-dialog-header">
        <div className="language-heading">
          <h2 id="language-heading">{t("i18n.language")}</h2>
          <button
            type="button"
            className="dialog-close"
            aria-label={t("i18n.close")}
            title={t("i18n.close")}
            onClick={close}
          >
            ×
          </button>
        </div>

        <label className="language-search-label" htmlFor="language-search">
          {t("i18n.searchLanguages")}
        </label>
        <Input
          ref={searchRef}
          id="language-search"
          type="search"
          autoComplete="off"
          spellCheck={false}
          aria-controls="language-options"
          value={query}
          onChange={(event: ChangeEvent<HTMLInputElement>): void => setQuery(event.target.value)}
        />
      </div>

      <div className="language-dialog-scroll">
        <div id="language-options" className="language-options" translate="no">
          {filteredLangs.map(
            ({ code, label, labelLocale }: LangInfo): JSX.Element => (
              <button
                key={code}
                type="button"
                className="language-option"
                data-locale={code}
                aria-pressed={code === locale}
                onClick={(): void => {
                  setLocale(code);
                  close();
                }}
              >
                <span lang={labelLocale} dir="auto">
                  {label}
                </span>
                <small dir="ltr">{code.toUpperCase()}</small>
              </button>
            ),
          )}
        </div>

        {filteredLangs.length === 0 && (
          <p className="language-empty">{t("i18n.noLanguagesFound")}</p>
        )}
      </div>
    </dialog>
  );
}
