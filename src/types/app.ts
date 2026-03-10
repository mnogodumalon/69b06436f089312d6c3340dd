// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Datenerfassung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    foo?: string;
    bar?: string;
  };
}

export const APP_IDS = {
  DATENERFASSUNG: '69b064254b5694e8cf24d8b2',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'datenerfassung': {
    'foo': 'string/text',
    'bar': 'string/text',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateDatenerfassung = StripLookup<Datenerfassung['fields']>;