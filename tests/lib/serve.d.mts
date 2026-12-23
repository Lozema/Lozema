export declare const serve: (root: string, mounts?: Record<string, string>) => Promise<{ url: string; pages: Map<string, string>; close: () => void }>;
