/* The part of the framework that the form adapter uses. Only public members, so that a new version does not break it. */
export interface Framework {
  Validator: { defaults: { errorElement?: string } };
  Culture: { decimalSeparator: string };
  tryGetWidget?(element: Element): { options?: { allowNegatives?: boolean; minValue?: unknown } } | null | undefined;
}
