interface TurboWarpExtension {
  getInfo(): Record<string, unknown>;
}

interface TurboWarpThread {
  [key: string]: unknown;
}

interface TurboWarpBlockUtility {
  thread?: TurboWarpThread;
  startHats(opcode: string, fields?: Record<string, string>, target?: unknown): TurboWarpThread[];
}

interface ScratchTranslate {
  /** The language the editor shows, when the host tells it. */
  readonly language?: string;
  (text: string): string;
  (
    message: {default: string; description?: string},
    placeholders?: Record<string, string | number>
  ): string;
}

interface ScratchApi {
  extensions: {
    unsandboxed: boolean;
    register(extension: TurboWarpExtension): void;
  };
  BlockType: Record<'COMMAND' | 'REPORTER' | 'BOOLEAN' | 'HAT' | 'EVENT', string> &
    Partial<Record<'LABEL' | 'BUTTON', string>>;
  ArgumentType: Record<'STRING' | 'NUMBER' | 'BOOLEAN', string>;
  Cast: {
    toString(value: unknown): string;
    toNumber(value: unknown): number;
    toBoolean(value: unknown): boolean;
  };
  translate: ScratchTranslate;
  vm?: {
    extensionManager?: {refreshBlocks?(extensionId: string): Promise<unknown>};
    runtime?: {
      [key: string]: unknown;
      startHats(
        opcode: string,
        fields?: Record<string, string>,
        target?: unknown
      ): TurboWarpThread[];
    };
  };
}

declare const Scratch: ScratchApi;
