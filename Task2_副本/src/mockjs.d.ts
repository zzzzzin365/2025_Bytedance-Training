declare module 'mockjs' {
  interface RandomAPI {
    integer(min: number, max: number): number;
    guid(): string;
    ctitle(min?: number, max?: number): string;
    pick<T>(arr: readonly T[]): T;
    shuffle<T>(arr: T[]): T[];
  }

  interface MockStatic {
    Random: RandomAPI;
  }

  const Mock: MockStatic;

  export default Mock;
}

